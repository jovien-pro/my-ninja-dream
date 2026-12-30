import { sin, cos, clamp } from './geo.js'

const smooth = (a,b,t) => {const k=clamp((t-a)/(b-a));return k*k*(3-2*k)}

// The sole rolls about the same point during a turn. Save that point
// before applying heel or toe compensation. A sharp cut needs a short
// repositioning step instead of dragging the anchored ankle across the knee.
export function turnStep() {
  let loaded, yaw, x, z, age, dx, df, twist, peel, previous
  function reset() {
    loaded = false
    age = 1
    dx = df = twist = peel = previous = 0
  }
  reset()
  function place(goal,s,u,span,p,scale,sn,cs,angle,dt,motion,enabled) {
    goal.heading = 0
    if (!enabled) { reset(); return }
    // Include the last few millimetres of a descending heel when
    // deceleration puts the heel on the floor before phase wraps.
    const contact = u <= span || (u > .89 && goal.lift < .011 && span < .36)
    const down = motion > .01 && contact
    if (down && !loaded && !previous) {
      yaw = angle
      dx = df = twist = 0
      x = p.x + scale*(goal.left*cs - goal.f*sn)
      z = p.z - scale*(goal.left*sn + goal.f*cs)
      loaded = true
    }
    previous = down
    if (loaded) {
      const across = ((x-p.x)*cs - (z-p.z)*sn)/scale
      const forward = -((x-p.x)*sn + (z-p.z)*cs)/scale
      const rotation = Math.atan2(sin(yaw-angle),cos(yaw-angle))
      const deviation = Math.hypot(across-goal.left,forward-goal.f)
      if (deviation>1.3) {reset(); return}
      const crowded = s*across < .047 || s*across > .33 || Math.abs(forward)>.44
      const pivot = Math.abs(rotation)>.58 || deviation>.295 || crowded
      if (!down || pivot) {
        loaded = false
        age = 0
        peel = down ? 1 : 0
      } else {
        dx = across-goal.left
        df = forward-goal.f
        twist = rotation
      }
    }
    if (!loaded) age += dt
    const open = loaded ? 1 : 1-smooth(0,.097,age)
    if (open>0) {
      goal.left += dx*open
      goal.f += df*open
      goal.heading = twist*open
    }
    if (peel && age<.175) {
      const pulse = smooth(0,.044,age)*(1-smooth(.085,.175,age))
      goal.lift += pulse*.072
      goal.toe -= pulse*.096
    }
  }
  return { place, reset }
}
