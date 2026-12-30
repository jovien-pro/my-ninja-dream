import { clamp, step, sin, cos, exp, mix, TAU } from './moule.js'

// Eight poses per arm, from mid-stance through push-off, flight and catch.
// Shoulder pitch, elbow bend, opening, inward rotation and wrist pitch.
// The back swing opens the elbow first. The wrist follows it on the return.
// The shoulder goes behind the body at speed, without freezing the forearm.
const walk = [
  [-.19,.47,.23,.10,-.12], [ .10,.52,.21,.15,-.13],
  [ .29,.61,.18,.18,-.07], [ .23,.68,.19,.16, .01],
  [-.04,.59,.22,.07, .03], [-.36,.41,.26,.01, .01],
  [-.58,.29,.26,.01,-.05], [-.50,.34,.25,.04,-.10],
]
const run = [
  [-.30,.98,.30,.22,-.18], [ .29,1.26,.24,.31,-.23],
  [ .76,1.55,.18,.37,-.13], [ .61,1.73,.19,.35, .02],
  [ .01,1.51,.27,.25, .10], [-.64,1.17,.35,.16, .06],
  [-.98,.83,.39,.09,-.04], [-.81,.76,.35,.12,-.12],
]
const sprint = [
  [-.44,.63,.45,.12,-.20], [ .24,1.01,.36,.25,-.28],
  [ .85,1.58,.24,.34,-.16], [ .65,1.78,.24,.30, .06],
  [-.13,1.41,.33,.15, .12], [-.81,.84,.42,.09, .04],
  [-1.12,.39,.46,.04,-.09], [-.99,.34,.46,.05,-.16],
]

function sample(track, phase, out) {
  const x = phase * 8, i = Math.floor(x), t = x - i
  const a = track[(i-1)&7], b = track[i&7], c = track[(i+1)&7], d = track[(i+2)&7]
  const u = 1-t, p = .5*t*u*u, q = -.5*t*t*u, h = t*t*(3-2*t)
  for (let j = 0; j < out.length; j++)
    out[j] = b[j] + h*(c[j]-b[j]) + p*(c[j]-a[j]) + q*(d[j]-b[j])
}

// Exact critical response to a constant demand during this simulation step.
// Body mass takes longer to move than the eyes. Inputs never wait on a pose.
function spring(rate) {
  let x = 0, v = 0
  return {
    reset() { x = v = 0 },
    move(target, dt) {
      const d = x-target, k = v+rate*d, decay = exp(-rate*dt)
      x = target+(d+k*dt)*decay
      v = (v-rate*k*dt)*decay
      return x
    },
  }
}

export function runningBody(grade, cape) {
  const eyes = spring(42), pelvis = spring(19), ribs = spring(27), lean = spring(20)
  const load = spring(24), release = spring(12)
  const a = new Float64Array(5), b = new Float64Array(5), c = new Float64Array(5)
  const reach = [ .94, 1, 1.04, .94, .84 ][grade]
  const shoulder = [{up:0,back:0},{up:0,back:0}]
  let look = 0, twist = 0, lag = 0, bend = 0, push = 0, settle = 0, weight = 0
  let phase = 0, jog = 0, fast = 0, force = 0, time = 0, breath = 0
  return {
    shoulder,
    reset() {
      for (const s of [eyes,pelvis,ribs,lean,load,release]) s.reset()
      look = twist = lag = bend = push = settle = weight = time = force = breath = 0
      for (const p of shoulder) p.up = p.back = 0
    },
    update(dt, state, leg, run, sprint, active) {
      jog = run
      fast = sprint
      const speed = state.velocity
      const ahead = state.steering || 0
      const rate = state.turn || 0
      const curve = active ? Math.tanh(.082*rate+.3*ahead) : 0
      const pull = active ? Math.tanh(rate * (.036+.009*Math.min(speed,10))) : 0
      look = eyes.move(.66*curve,dt)
      twist = ribs.move(.32*curve,dt)
      lag = pelvis.move(-.25*curve,dt)
      bend = lean.move(pull,dt)
      push = load.move(active ? leg.accel : 0,dt)
      settle = release.move(push,dt)
      // Chest expansion carries past a sharp stop. The period is integrated
      // instead of reevaluating an oscillator against a changing frequency.
      force += ((active ? step(1.6,11,speed) : 0)-force) * -Math.expm1(-dt*(speed>4?2.8:1.04))
      time += dt*(2.5+3.9*force)
      breath = sin(time)*force
      weight = active ? 1 : 0
      for (const p of shoulder) p.up = p.back = 0
    },
    hips(waist, cycle, k) {
      phase = cycle
      weight *= k
      if (!weight) return
      const w = weight, h = waist.position, r = waist.rotation
      // Load one leg just after the heel touches. The centre of mass
      // travels forward past that leg before the toes leave the floor.
      const support = cos(cycle-.17)
      const sink = .5+.5*cos(2*cycle-.35)
      const roll = mix(.072,.048,jog)
      h.x += w * ((.024-.011*jog)*support - .028*bend)
      h.y += w * (.015*jog - .012*sink - .037*bend*bend - .023*Math.max(0,-settle))
      h.z += w * (.012*sin(2*cycle-.2) + .038*Math.max(0,-settle))
      r.x -= w * (.038*jog + .028*push)
      r.y += w * (lag-.065*sin(cycle+.19)+.021*cos(cycle))
      r.z += w * (roll*support - .025*sin(cycle) + .046*bend)
    },
    spine(chest,skull,waist,watch) {
      if (!weight) return
      const w = weight, r = chest.rotation, h = skull.rotation
      const beat = sin(phase-.22)
      const shift = .067*cos(phase-.16) + .024*fast*sin(2*phase-.41)
      // Keep the head above the bearing leg. Counter-rotate the chest
      // against the hip and let the gaze find the exit before the feet.
      r.x += w * (.027*jog - .033*cos(2*phase-.55) - .073*push + .032*settle + .012*breath)
      r.y += w * (twist-lag + .077*beat + .038*jog*sin(phase+.25))
      r.z += w * (.195*bend - shift - .036*sin(phase+.33))
      h.x += w * (.048*push - .033*settle + .024*cos(2*phase-.92))
      h.y += w * (look-twist - .046*beat) * (1-watch)
      h.z -= w * (.111*bend - .035*sin(phase+.33))
    },
    arm(s, arm, hand, wrist, rotate, frame, hold, k) {
      const f = phase/TAU + (s < 0 ? .5 : 0) - s*.006 + .041*jog
      sample(walk,f,a)
      sample(run,f,b)
      sample(sprint,f,c)
      for (let j=0;j<a.length;j++) a[j] = mix(a[j], mix(b[j],c[j],fast),jog)
      const front = sin(f*TAU), outside = s*bend
      const shoulderPose = shoulder[s>0?1:0]
      shoulderPose.up = weight*(.006*breath+.012*jog*front+.009*cos(2*phase-.61)+.013*outside)
      shoulderPose.back = -weight*(.013+.018*jog)*front
      const arrest = Math.max(0,-push)
      const open = (grade===0 && s<0 ? .127 : 0) + .16*arrest + .155*Math.max(0,outside) + .04*bend*bend
      const upper = a[0]*reach + .082*push - .036*settle + .175*outside + .04*jog*s
      const sweep = cape ? Math.min(.333,a[2]+open) : a[2]+open
      rotate(arm, upper, s*a[3], s*sweep, null,hold?.[0],k)
      rotate(hand, a[1] - .15*arrest + .06*push + .053*s, .057*s*front, -.104*s, null,hold?.[1],k)
      rotate(wrist, a[4]-.11*arrest, (.051+.151*jog+.082*fast)*s, s*(.08-.09*front),frame,hold?.[2],k)
    },
    get look() { return look*weight },
    get effort() { return force },
    get breath() { return breath },
  }
}
