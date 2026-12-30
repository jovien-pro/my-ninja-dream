import { Quaternion } from 'three'
import { applyLimb, blendPose, emptyPose, sample } from './mocap.js'
import { mix, clamp } from './geo.js'

const wrap = f => f - Math.floor(f)
const ease = f => clamp(f)**2 * (3 - 2*clamp(f))

// Zero in the controller is the middle of right support. Each recording
// has its own offset from heel strike to the ankle crossing under the hip.
// Blend in this contact frame, never between unrelated clock times.
export function strideSample(t, jog, sprint, out = emptyPose()) {
  if (sprint >= 1) return sample('sprint',wrap(t+.071),out)
  if (jog <= 0) return sample('walk',wrap(t+.279),out)
  if (jog >= 1) sample('run',wrap(t+.104),out)
  else {
    sample('walk',wrap(t+.279),out)
    blendPose(out,sample('run',wrap(t+.104)),jog)
  }
  if (sprint > 0) blendPose(out,sample('sprint',wrap(t+.071)),sprint)
  return out
}

export function capturedStride() {
  const pose=emptyPose(), chestWorld=new Quaternion(), local=new Quaternion()
  let weight=0, follow=0, jog=0, sprint=0
  return {
    reset() { weight=follow=0 },
    prepare(t, gait, leg, waist, dt, available) {
      // Let the authored weight shifts take over on hard cuts and braking.
      const drive = ease((leg.fore-.2)/.72) * (1-.56*clamp(Math.abs(leg.bank)))
        * (1-.57*clamp(Math.abs(leg.accel)))
      follow += (drive*available-follow)*-Math.expm1(-dt*20)
      weight = Math.min(follow*ease(follow/.24),available)
      if (weight < .001) { weight=0; return }
      jog=gait.jog
      sprint=gait.sprint
      strideSample(t,jog,sprint,pose)
      const h=waist.position
      h.x=mix(h.x,pose.root.x-.06*leg.bank,.74*weight)
      const height=mix(.88,.841-.023*sprint,jog)
      h.y=mix(h.y,height+pose.root.y,.59*weight)
      h.z+=weight*.48*pose.root.z
      waist.quaternion.slerp(pose.hips,.68*weight)
    },
    spine(waist,chest,skull,watch) {
      if (!weight) return
      local.copy(pose.hips).invert().multiply(pose.chest)
      chest.quaternion.slerp(local,.73*weight)
      chestWorld.multiplyQuaternions(waist.quaternion,chest.quaternion)
      local.copy(chestWorld).invert().multiply(pose.head)
      skull.quaternion.slerp(local,.79*weight*(1-watch))
    },
    arm(s,arm,elbow) {
      if (!weight) return
      const track=pose.arms[s>0?1:0]
      applyLimb(track,arm,elbow,chestWorld,.92*weight)
      // Aki has shorter forearms than the sprinter. Restore the wrist
      // excursion by amplifying the measured backswing at the shoulder.
      arm.rotation.x -= .24*weight*sprint*track.upper.z
      elbow.rotation.x += .095*weight*sprint*(elbow.rotation.x-1.28)
    },
    swing(goal,s,u,span,waist) {
      if (!weight || u <= span) return
      // The ground solver owns the planted interval and both derivatives
      // at entry and exit. During flight reconstruct each ankle from the
      // captured thigh and shin at the character's own lengths.
      const v=(u-span)/(1-span)
      const k=weight*(1-.31*jog*(1-sprint))*ease(v/.30)*ease((1-v)/.31)
      const {upper:a,lower:b,end}=pose.legs[s>0?1:0]
      const x=.426*a.x+.401*b.x
      const y=.426*a.y+.401*b.y
      const z=.426*a.z+.401*b.z
      const toe=clamp(Math.atan2(end.y,-end.z)+.38+.27*sprint,-1.24,.24)
      goal.f=mix(goal.f,-z-waist.position.z,.84*k)
      goal.left=mix(goal.left,.103*s+x+waist.position.x,.76*k)
      goal.toe=mix(goal.toe,toe,.72*k)
      const clearance=-.18*Math.sin(Math.min(0,goal.toe))-.094*(1-Math.cos(goal.toe))
      const lift=Math.max(clearance,.785-.06*jog+pose.root.y+y)
      goal.lift=mix(goal.lift,lift,.82*k)
    },
  }
}
