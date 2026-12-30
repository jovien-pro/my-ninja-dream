import { clamp, mix, sin, PI } from './geo.js'
import { Quaternion, Vector3 } from 'three'
import { emptyPose, sample, applyTorso, applyLimb } from './mocap.js'

const ease = (lo, hi, t) => {
  const x = clamp((t - lo)/(hi - lo))
  return x*x*(3-2*x)
}
const pulse = (t, a, peak, end) => ease(a,peak,t) * (1-ease(peak,end,t))

// The contact clock keeps running while the next jump is winding up.
// Physics has already left the ground at that point, but the weight is
// still passing over the same foot. Keep that foot until the toe rolls off.
export function leapMotion() {
  let elapsed, airborneTime, previous, onBark, lead, aim, speed, impact, following, doubled, descent, force
  const take = flightClock()
  const pose = { legs: [{},{}], from: [{},{}], take }
  function reset() {
    previous = onBark = following = doubled = false
    elapsed = airborneTime = speed = aim = descent = 0
    lead = force = impact = 1
    pose.change = null
    take.clear()
  }
  reset()
  function update(s, leg, dt, enabled) {
    if (!enabled || s.wallRun || s.ledge || s.climb || s.kick || s.lift || s.dash) {
      reset()
      return null
    }
    const inAir = !s.grounded && !s.takeoff
    const landed = s.grounded && previous
    const contact = s.plant > 0
    if (landed) {
      impact = 0
      onBark = contact
      force = clamp((s.landingSpeed || 8)/12,.45,1.14)
    }
    if (inAir && (!previous || leg.double)) {
      if (leg.double && previous) {
        // Preserve the actual outgoing geometry, even when the second
        // impulse is triggered before the first knee has reached its apex.
        pose.change = {
          yaw: pose.yaw, turn: pose.turn, lean: pose.lean,
          bank: pose.bank, height: pose.height,
          left: {...pose.left}, right: {...pose.right},
        }
        for (let i=0;i<2;i++) Object.assign(pose.from[i],pose.legs[i])
      } else {
        pose.change = null
        airborneTime = 0
      }
      lead = onBark || leg.double ? -lead : leg.lead
      following = onBark
      doubled = !!leg.double && previous
      onBark = false
      elapsed = descent = 0
      speed = s.velocity
      take.launch(s,lead,doubled)
    }
    if (inAir || landed || contact || onBark) leg.lead = lead
    if (inAir) {
      elapsed += dt
      airborneTime += dt
      speed = mix(speed,s.velocity,1-Math.exp(-dt*12))
      const dy = s.verticalSpeed
      const h = s.clearance ?? Infinity
      const left = s.branchLeft ?? (dy >= 0 ? Infinity : s.flight ?
        h / Math.max(2.4,-dy) : (2*h)/(Math.sqrt(dy*dy + 52*h)-dy))
      const approach = Number.isFinite(left) ? 1-ease(.021,s.branch ? .253 : .222,left) : 0
      aim = Math.max(approach,aim-dt*6)
      leg.brace = aim
      // Looking straight down over an alley initially measures the
      // street, then the tiles several metres above it. Use the far lip
      // to time the descent until the feet come within reach of the roof.
      // Ground contact itself still follows the surface under the player.
      let remaining=left
      if (s.crossing && dy<0 && !s.flight && !doubled && !aim) {
        const clearance=Math.max(0,s.crossing.height)
        const prediction=2*clearance/(Math.sqrt(dy*dy+52*clearance)-dy)
        remaining=mix(prediction,left,ease(.68,1.08,elapsed))
      }
      take.advance(s,dt,remaining,elapsed,airborneTime)
      descent = mix(descent,dy,1-Math.exp(-dt*28))
    } else aim = 0
    previous = inAir
    impact += dt
    if (impact >= .38 && !inAir && !s.takeoff && !contact) {
      onBark = following = false
      take.clear()
      return null
    }

    if (!inAir) take.land(impact,onBark,dt)
    const branch = inAir && !!s.branch
    const drive = ease(0,8.5,speed)
    const quick = onBark || (following && inAir)
    const land = pulse(impact,0,quick ? .083 : .103,quick ? .211 : .334)
    const rebound = inAir && following ? 1-ease(.008,.151,elapsed) : 0
    const gather = onBark ? 1-ease(.175,.338,impact) : 0
    const brace = Math.max(gather,rebound,branch ? aim : 0)
    const plantLeg = rebound > 0 ? -lead : lead
    const fall = ease(.2,10,-descent)
    const spread = ease(.18,.44,elapsed) * (1-ease(0,10,-descent))
    const fold = pulse(elapsed,.078,.297,.66)
    const switchLegs = doubled ? ease(0,.218,elapsed) : 1
    const aerial = inAir ? ease(0,.176,airborneTime) : 0
    Object.assign(pose,{
      inAir, lead, drive, fall, spread, land, brace, plantLeg, onBark,
      branch, aerial, fold, switchLegs, elapsed, force, impact,
      push: pulse(elapsed,0,.137,.37),
      pull: ease(.13,.493,elapsed),
      tuck: leg.tuck,
      balance: leg.bank,
      // Let the shoulders arrive a little after the pelvis.
      settle: pulse(impact,.018,quick ? .115 : .145,quick ? .224 : .372),
      carry: !inAir && !onBark ? 1-ease(0,.155,impact) : 0,
      anticipation: !onBark && s.takeoff ? leg.wind : 0,
      contact: aim,
      reaching: !branch && inAir && aim > 0,
    })
    return pose
  }
  return { update, reset }
}

// Catch residual speed from the previous sprint. The short push-off
// can otherwise turn the free thigh by more than 60° in one 30 Hz frame.
// Preserve small changes one-to-one, roll off unusually fast swings and
// leave the landing and its contact constraints completely untouched.
export function gapHandoff(limbs) {
  const links=limbs.flatMap(({arm,hand,wrist,leg,shin,foot})=>
    [arm,hand,wrist,leg,shin,foot].map((bone,i)=>({
      q:bone.quaternion, from:new Quaternion(), rate:[24,22,17,25,32,28][i],
    })))
  return {
    remember() { for (const link of links) link.from.copy(link.q) },
    advance(dt) {
      for (const {q,from,rate} of links) {
        const arc=from.angleTo(q), limit=dt*rate
        if (arc<=.63*limit) continue
        const part=.63+.37*Math.tanh((arc/limit-.63)/.37)
        q.slerp(from,1-part*limit/arc)
      }
    },
  }
}

// The rear ankle first points along the line of thrust. Only then does
// the heel come up towards the seat while the lead foot unfolds to land.
export function leapLeg(p, side, glide) {
  const { drive, fold, tuck, fall, spread, lead, pull, push, elapsed } = p
  const index = side===1 ? 1 : 0
  const target = p.legs[index]
  const front = side===lead
  const lengthen = ease(.32,.68,elapsed)
  const reach = ease(.008,.169,elapsed)
  const recover = pulse(elapsed,.21,.53,.98)
  // In a held glide the vertical speed settles to a constant. Keep the
  // free leg and ankle trimming the balance, out of phase with the hands.
  const trail = glide * ease(.47,.86,elapsed)
  const sway = trail * sin(4.7*elapsed + side)
  const hip = front ? .98+.28*drive+.33*push+.65*fold+.24*tuck+.17*spread-.48*fall-.2*glide
    : -.38-.39*push-.13*drive+.45*pull+.36*recover+.22*tuck+.13*fall
  const knee = front ? -1.02-.36*reach-.78*fold-.21*tuck-.16*spread+.56*fall+.13*lengthen
    : -.56+.29*push-1.17*pull-.36*spread-.23*tuck+.65*fall
  const ankle = front ? -.36-.24*push+.34*fold+.29*lengthen+.065*fall
    : -.53-.14*push+.74*pull+.25*spread-.27*fall
  const a = p.from[index], w = p.switchLegs
  target.hip = (w<1 ? mix(a.hip,hip,w) : hip) + .108*sway
  target.knee = w<1 ? mix(a.knee,knee,w) : knee
  target.ankle = (w<1 ? mix(a.ankle,ankle,w) : ankle) + .12*trail*sin(4.7*elapsed + side - .67)
  return target
}

export function setLeapTorso(p, legs, waist, chest, head, glide) {
  const {drive,lead,fold,spread,fall,push,land,brace,settle,force,plantLeg,contact} = p
  const c=chest.rotation, h=head.rotation, w=waist.rotation, hip=waist.position
  // The lifted hip leads. The shoulder comes back on that side, catches
  // up over the apex and opens towards the new foothold on the descent.
  const air = p.aerial * (1-contact) * (1-.39*glide)
  const carry = p.switchLegs
  const pitch = .29+.24*drive+.17*push+.23*fold+.145*spread-.078*fall+(p.branch ? .09 : 0)
  const twist = lead*(.123+.16*push+.13*fold-.098*spread-.154*fall)
  const counter = -lead*(.246+.212*push+.259*fold-.14*spread-.285*fall)
  const tilt = lead*(.081*push+.046*fold-.08*fall)-.09*p.balance+.073*glide*sin(4.7*p.elapsed-.44)
  const prior = p.change
  const yaw = carry<1 ? mix(prior.yaw,twist,carry) : twist
  const turn = carry<1 ? mix(prior.turn,counter,carry) : counter
  const lean = carry<1 ? mix(prior.lean,pitch,carry) : pitch
  const lift = .9+.017*push-.069*fold-.06*p.tuck
  const height = carry<1 ? mix(prior.height,lift,carry) : lift
  const bank = carry<1 ? mix(prior.bank,tilt,carry) : tilt
  p.bank=bank
  p.height=height
  p.yaw=yaw
  p.turn=turn
  p.lean=lean
  w.y=mix(w.y,yaw,air)
  w.z=mix(w.z,bank,air)
  hip.y=mix(hip.y,height,air)
  hip.x=mix(hip.x,.028*lead*(push-fold),air)
  c.x=mix(c.x,-lean,air)-.112*p.anticipation-.125*settle*force
  c.y=mix(c.y,turn,air)
  c.z=mix(c.z,-1.37*bank+.055*lead*spread,air)
  h.x=mix(h.x,.79*lean-.13*fall,air)+.084*settle*force+.047*p.anticipation
  h.y=mix(h.y,-.82*(turn+yaw),air)
  h.z=mix(h.z,.43*bank,air)
  if (brace > 0) {
    const load = land*(.127+.043*force)
    hip.y=mix(hip.y,.806-load,brace)
    hip.x=mix(hip.x,plantLeg*(.026+.044*land),brace)
    hip.z=mix(hip.z,.026+.061*land-.069*settle,brace)
    w.y=mix(w.y,plantLeg*(.176-.077*settle),brace)
    w.z=mix(w.z,-.069*plantLeg*land,brace)
    c.x=mix(c.x,-.636-.274*settle,brace)
    c.y=mix(c.y,plantLeg*(-.34+.238*settle),brace)
    c.z=mix(c.z,plantLeg*(.056+.097*settle),brace)
    h.x=mix(h.x,.49+.147*settle,brace)
    h.y=mix(h.y,plantLeg*(.126-.137*settle),brace)
    h.z=mix(h.z,-.061*plantLeg,brace)
  }
}

export function setPerch(p, ankle, s) {
  const k = p.brace, front = p.plantLeg===s
  ankle.f = mix(ankle.f,front ? .099 : -.238-.046*p.land,k)
  ankle.left = mix(ankle.left,(front ? .12 : .153)*s,k)
  ankle.toe = mix(ankle.toe,front ? -.017 : -.49-.157*p.land,k)
  ankle.lift = mix(ankle.lift,front ? .004 : .092+.062*p.land,k)
}

export function setLeapArm(p, arm, hand, side, front, glide, wrist) {
  const {aerial,spread,fold,fall,push,drive,land,settle,brace,pull,elapsed} = p
  const air = aerial*(1-.66*glide)*(1-.68*p.contact)
  const elbow = pulse(elapsed,.007,.21,.565)
  const flick = pulse(elapsed,.06,.265,.638)
  const lifted = side===p.lead
  const away = lifted ? 1 : 0
  const sweep = .18+.085*drive+.56*spread+.52*fall+.14*fold+.116*away
  const reach = lifted ? -.86-.39*push+.46*pull+.37*fall
    : .95+.48*push-.91*pull-.57*fall-(p.branch ? .27*pull : 0)
  const bend = lifted ? .34+.154*elbow+.22*fall : .76+.589*elbow-.173*pull
  const support = side===p.plantLeg
  const load = Math.max(.66*settle,brace)
  const k = p.switchLegs
  const key = side===1?'right':'left'
  const previous = p.change?.[key]
  const cache = p[key] ??= {}
  cache.x = reach
  cache.y = side*(.139+.16*(1-away)-.11*spread)
  cache.z = side*sweep + .21*glide*sin(4.7*elapsed-.41)
  cache.flex = bend
  cache.twist = side*(.09+.13*elbow-.138*spread)
  cache.out = -side*(.065+.138*elbow+.074*fall)
  cache.tip = -.22+.29*flick+.13*spread+.087*away
  cache.roll = side*(.082+.26*flick+.245*fall) + .27*glide*sin(4.7*elapsed-1.03)
  cache.sway = side*(.165-.29*flick-.112*fall)
  if (k<1) for (const axis in cache) cache[axis]=mix(previous[axis],cache[axis],k)
  const a=arm.rotation, b=hand.rotation
  a.x=mix(mix(a.x,cache.x,air),support ? -.39-.55*settle : .63-.41*land,load)
  a.y=mix(mix(a.y,cache.y,air),side*.16,load)
  a.z=mix(mix(a.z,cache.z,air),side*(support ? .69+.201*settle : .528+.18*land),load)
  b.x=mix(mix(b.x,cache.flex,air),support ? .344+.21*settle : .823+.31*land,load)
  b.y=mix(mix(b.y,cache.twist,air),side*.121,load)
  b.z=mix(mix(b.z,cache.out,air),-side*.136,load)
  if (wrist) {
    const r=wrist.rotation
    r.x=mix(mix(r.x,cache.tip,air),-.212+.295*land,load)
    r.y=mix(mix(r.y,cache.roll,air),side*(.2+.22*settle),load)
    r.z=mix(mix(r.z,cache.sway,air),side*(.087-.17*settle),load)
  }
}

// Zero-based indices after removing the calibration pose. The player
// controls the duration of a jump, so synchronize each half of the motion
// to the actual trajectory rather than stretching one clock over the clip.
//                          start  launch  apex  touch  end  leading foot
const flightTakes = {
  // Original PARC gap jumps, 30 Hz. Launch and touch refer to the
  // supporting ankle. Each take pushes off the left foot.
  gap:      { start:46,  launch:59,  apex:66,  touch:74,  end:87,  lead:1, rate:30 },
  stepUp:   { start:94,  launch:106, apex:113, touch:120, end:133, lead:1, rate:30 },
  shortGap: { start:144, launch:158, apex:165, touch:172, end:187, lead:1, rate:30 },
  jump:  { start:123, launch:182, apex:215, touch:250, end:304, lead:0 },
  leap:  { start:43,  launch:75,  apex:99,  touch:132, end:159, lead:1 },
  bound: { start:39,  launch:66,  apex:98,  touch:138, end:166, lead:-1 },
}

function flightClock() {
  let track, apexTime, airborneWeight, armWeight
  return {
    clear() {
      this.name = null
      this.weight = this.arms = airborneWeight = armWeight = 0
      this.active = false
    },
    launch(s,lead,double) {
      // A curb, plunge or accidental fall has no jumping impulse.
      if (!s.jumpIndex && !s.branch && s.verticalSpeed<=0) {
        this.clear()
        return
      }
      this.switching = double && this.active
      this.active = false
      const crossing = !double && s.crossing
      this.name = s.branch ? 'bound'
        : crossing ? (crossing.rise>.32 ? 'stepUp' : crossing.width<3.6 ? 'shortGap' : 'gap')
        : s.velocity > 1.1 || double ? 'leap' : 'jump'
      track = flightTakes[this.name]
      this.flip = track.lead * lead < 0
      this.time = apexTime = 0
    },
    advance(s,dt,left,t,age) {
      if (!this.name) return
      const {start,launch,apex,touch,end} = track
      const dy = s.verticalSpeed
      const parkour = track.rate === 30
      let frame
      if (dy > 0 && !apexTime) {
        const rise = t/(t + dy/26)
        // Preserve the arm backswing. The shorter game wind-up leaves
        // some of that gesture to play over the start of the travel.
        // The game covers several times the measured distance. Give
        // the toe-off its original pace and slow near the apex, where
        // the joints change least. Never freeze a pose over the street.
        frame = parkour ? mix(launch-3,apex,rise*(1.24-.24*rise))
          : mix(launch-8,apex,rise) -
          (this.name==='jump' ? 18 : 10) * (1-ease(0,.235,t))
      } else {
        apexTime ||= t
        const elapsed = t-apexTime
        const fall = Number.isFinite(left) ? elapsed / Math.max(dt,elapsed+left) : elapsed/.63
        frame = mix(apex,touch,clamp(fall)*(parkour ? .79+.21*clamp(fall) : 1))
      }
      // Never rewind when the terrain below changes or a glide begins.
      const target = clamp((frame-start)/(end-start))
      const step = (parkour ? 43 : 172)*dt/(end-start)
      this.time = this.time ? clamp(target,this.time,this.time+step) : target
      this.weight = airborneWeight = parkour ? ease(.054,.276,age) : ease(.128,.338,age)
      this.arms = armWeight = ease(.024,.193,age)
      this.exchange = this.switching ? ease(0,.238,t) : 1
    },
    land(impact,bark,dt) {
      if(!this.name) return
      const {start,end} = track
      this.time = clamp(this.time + (track.rate || 120)*dt/(end-start))
      const fade = 1-ease(.004,bark ? .164 : .228,impact)
      this.weight = airborneWeight*fade
      this.arms = armWeight*fade
    },
  }
}

const pose = emptyPose()

// Mirror the sagittal plane and swap sides when the other foot steps out.
// The buffer belongs to this layer, leaving cached samples intact.
function readTake(clip) {
  sample(clip.name,clip.time,pose)
  if(clip.flip) {
    for(const part of pose.parts) {
      if(part.isQuaternion) { part.y = -part.y; part.z = -part.z }
      else part.x = -part.x
    }
  }
}

const armParent = new Quaternion(), oldPelvis = new Quaternion()
const inverseShin = new Quaternion(), tiltFoot = new Quaternion()
const metatarsal = new Vector3(), footAim = new Vector3()

// Only the acting rig is changed here. Translation and flight time belong to
// the game controller. The hips and legs return to IK before the hands and
// shoulders finish the recording's landing follow-through.
export function applyLeapCapture(p,skeleton,state,glide) {
  const clip = p.take
  if (!clip.name || clip.arms<=0) return
  const {waist,chest,skull,limbs} = skeleton
  readTake(clip)
  const air = clip.weight * (1-.76*glide)
  const brace = p.inAir && !state.grounded ? p.contact : 1
  const flight = (1-brace) * air
  const top = .9 * air * (1-.32*brace)
  oldPelvis.copy(waist.quaternion)
  applyTorso(pose,waist,chest,skull,top)
  waist.quaternion.slerp(oldPelvis,brace)
  armParent.copy(waist.quaternion).multiply(chest.quaternion)
  const reach = .94*clip.arms*(1-.76*glide)*(1-p.carry)*(1-.32*brace)
  for (const {s,arm,hand,leg,shin,foot} of limbs) {
    const i = (s>0)!==clip.flip ? 1 : 0
    applyLimb(pose.arms[i],arm,hand,armParent,reach)
    if (flight<=0) continue
    const track = pose.legs[i]
    applyLimb(track,leg,shin,waist.quaternion,.94*flight,true)
    // Keep the shoe's original roll around its long axis. Only aim the
    // metatarsal, with reduced weight for the noisier optical toe markers.
    inverseShin.copy(waist.quaternion).multiply(leg.quaternion).multiply(shin.quaternion).invert()
    footAim.copy(track.end).applyQuaternion(inverseShin)
    metatarsal.set(0,-.39,-.921).normalize().applyQuaternion(foot.quaternion)
    tiltFoot.setFromUnitVectors(metatarsal,footAim).multiply(foot.quaternion)
    foot.quaternion.slerp(tiltFoot,.72*flight)
  }

  // At the second impulse the elbow planes can point opposite ways.
  // Interpolating directions through zero turns an arm inside out. Retain
  // the outgoing local joint orientations and take the short arc instead.
  clip.joints ??= [waist,chest,skull,...limbs.flatMap(l =>
    [l.arm,l.hand,l.wrist,l.leg,l.shin,l.foot])].map(bone=>({q:bone.quaternion,from:new Quaternion()}))
  for(const {q,from} of clip.joints) {
    if(clip.exchange<1 && p.inAir) q.slerp(from,1-clip.exchange)
    else from.copy(q)
  }
  clip.active=true
}
