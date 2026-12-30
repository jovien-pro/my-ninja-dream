import { runningBody } from './course.js'
import { walkArc } from '../../stride.js'
import { Euler, Quaternion } from 'three'
import { alignPalm } from './attitudes.js'
import { sin, cos, clamp, step, mix, min, dice, exp } from './moule.js'

// Arm tracks in the chest frame. Angles in radians: backswing offset, range,
// elbow flexion, lateral opening, inward rotation and lag behind the hip.
const track = (back, swing, flex, out, cross, lag = 0.13) => ({ back, swing, flex, out, cross, lag })
const loose = track(-0.15, 0.34, 0.37, 0.19, 0.08)
const march = track(-0.23, 0.56, 0.54, 0.24, 0.12, 0.04)
const carry = track(-0.33, 0.22, 0.88, 0.33, 0.45, 0.27)
const pump = track(-0.52, 0.86, 1.41, 0.26, 0.35, 0.07)
const sweep = track(-0.99, 0.18, 0.26, 0.42, 0.06, 0.32)
const glide = track(-0.68, 0.29, 0.38, 0.61, 0.04, 0.34)
const high = track(-0.34, 0.52, 1.65, 0.33, 0.47, 0.12)
const drive = track(-0.51, 0.79, 1.14, 0.44, 0.33, 0.04)
const folded = track(-0.08, 0.22, 1.69, 0.37, 0.65)
const easy = track(-0.27, 0.39, 0.47, 0.27, 0.06, 0.31)
const quiet = track(-0.13, 0.21, 0.29, 0.2, 0.09, 0.21)
const gather = track(-0.54, 0.31, 1.21, 0.38, 0.51)
const wing = track(-0.33, 0.43, 0.41, 0.86, -0.07, 0.25)
const tuck = track(-0.52, 0.62, 1.48, 0.2, 0.23)
const brace = track(-0.58, 0.33, 0.95, 0.49, 0.3)

// A pair of holds can replace one or both pendulums. These are resolved
// once against the actual shoulder, including a duellist's rotated wrist.
const holds = {
  pack: [[0.113, 0.33, -0.189], [0.61, -0.8, -0.03], [2.41, 0.11, -0.48]],
  obi: [[0.144, 0.159, -0.154], [0.79, 0.04, 0.66], [0.21, 0.2, -0.91]],
  back: [[0.077, 0.124, 0.18], [0.77, -0.18, 0.38]],
  hip: [[0.196, 0.151, -0.069], [0.86, 0.09, 0.34], [0, 0.27, -0.55]],
  sleeve: [[0.077, 0.257, -0.225], [0.63, -0.74, 0.25], [1.32, 0.17, -1.05]],
}
const pair = (a,b = a) => [a,b]
// Footprint, step length, heel height, vertical impulse and spine. Values
// describe the movement, never the character's speed through the world.
const form = (length, width, lift, spring, twist, stroll, chase, walk, run, opts = {}) =>
  ({ length, width, lift, spring, twist, stroll, chase, walk, run, ...opts })
const styles = {
  // Scouts lead with the shoulder. A courier protects the mail when walking
  // and lets go to pump both arms on the run.
  scout: form(1.02, .087, 1.02, 1.04, .31, .12, .58, pair(march, easy), pair(sweep, pump), { bias: -.12, pitch: .02 }),
  courier: form(.91, .088, 1.18, 1.33, .39, .13, .43, pair(loose, march), pair(pump, high), { hold: ['pack'], bias: .105, roll: .063, flick: .035 }),
  captain: form(1.10, .073, .79, .62, .205, .012, .34, pair(quiet, easy), pair(folded, glide), { hold: ['hip'], bias: -.18, roll: .025, runLength: 1.09 }),
  wall: form(1.12, .151, .91, .75, .36, .12, .47, pair(march, carry), pair(drive, brace), { hold: [null, 'obi'], sink: .039, sway: .055, roll: .069, bias: .125 }),
  healer: form(.95, .078, .93, 1.07, .23, .046, .28, pair(carry, loose), pair(tuck, pump), { hold: [null, 'pack'], retain: .58, bias: -.08, flick: .019 }),
  mentor: form(1.035, .097, .76, .64, .18, .082, .235, pair(quiet), pair(easy, gather), { hold: ['back','back'], retain: .2, sway: .025, roll: .022, pitch: -.045 }),
  smith: form(.94, .118, .94, .85, .265, .112, .31, pair(loose, carry), pair(brace, pump), { hold: [null, 'hip'], sway: .048, bias: -.095, sink: .014 }),
  veteran: form(.915, .149, .84, .64, .22, .143, .385, pair(carry, march), pair(brace, drive), { hold: ['obi'], sink: .052, sway: .06, roll: .085, flick: .032 }),
  court: form(1.14, .079, .71, .54, .146, -.028, .162, pair(quiet), pair(gather, sweep), { hold: ['sleeve','back'], retain: .46, bias: .195, sway: .018, roll: .021, pitch: .042 }),
  child: form(.91, .109, 1.26, 1.43, .36, .077, .29, pair(easy, march), pair(wing, wing), { roll: .105, flick: .038, sway: .053 }),
  elder: form(.81, .121, .74, .57, .159, .186, .314, pair(quiet, carry), pair(gather, easy), { hold: [null, 'back'], sway: .045, sink: .036, roll: .072 }),
  artisan: form(.97, .119, 1.01, .94, .258, .092, .354, pair(easy, loose), pair(drive, pump), { hold: ['hip'], sway: .044, roll: .05 }),
  porter: form(.92, .138, .84, .79, .19, .202, .41, pair(carry, easy), pair(gather, drive), { hold: ['pack'], retain: .74, sink: .032, sway: .052 }),
  host: form(.955, .082, .82, .81, .185, .031, .209, pair(quiet, loose), pair(tuck, high), { hold: ['obi'], bias: .087, roll: .036 }),
  sword: form(1.04, .116, 1.06, .89, .31, .077, .525, pair(march, loose), pair(pump, sweep), { hold: [null,'obi'], sink: .022, bias: .134 }),
  tracker: form(1.045, .087, .86, .77, .295, .142, .594, pair(loose, carry), pair(glide, sweep), { bias: -.15, sink: .04, roll: .04 }),
  wander: form(1, .10, 1, 1, .275, .07, .33, pair(loose, easy), pair(pump, tuck)),
}
const cast = { nao:'courier', kaede:'captain', takeru:'wall', rino:'healer', isao:'mentor', ikue:'smith', genjiro:'veteran', kuzuri:'court', mio:'child' }
const trades = {
  garde:'sword', soldat:'wall', ninja:'tracker', candidat:'scout', enfant:'child', maître:'mentor',
  enseignant:'captain', moine:'mentor', ancien:'elder', hôte:'host', lettré:'court', élégante:'court',
  marchand:'artisan', pêcheur:'porter', batelier:'artisan', porteur:'porter', fleuriste:'host',
  tisserand:'artisan', cuisinier:'smith', forgeron:'smith', charpentier:'artisan', musicien:'captain',
  voyageur:'wander', herboriste:'healer', soigneur:'healer', paysan:'porter',
}
function profile(person, seed) {
  const { age = 28, trade, bulk } = person.spec || {}
  const grade = person.id?.startsWith('heros-') ? Number(person.id[6]) : -1
  const key = cast[person.id] || (grade >= 0 ? 'scout' : age < 13 ? 'child' : age > 70 ? 'elder' : trades[trade] || 'wander')
  const p = { ...styles[key] }
  if (grade >= 0) {
    // At first the apprentice drives both elbows. The experienced runner
    // streamlines the arms, then shortens their travel under the mantle.
    p.walk = [pair(march),pair(easy,march),pair(carry,march),pair(march,quiet),pair(quiet)][grade]
    p.run = [pair(high,pump),pair(sweep,pump),pair(sweep,glide),pair(brace,sweep),pair(tuck,gather)][grade]
    p.length += .034 * (grade - 1)
    p.spring -= .084 * (grade - 1)
    p.chase = [.42,.59,.65,.47,.29][grade]
    // The trainee has a mailbag on the left hip. Let the arm swing
    // around its outer edge and come forward without crossing the chest.
    if (grade === 0) {
      p.walk[0] = track(-.175, .392, .39, .361, .035, .12)
      p.run[0] = track(-.44, .594, 1.39, .46, .06, .105)
    }
    p.hold = grade === 2 ? ['obi'] : grade === 3 ? [null,'obi'] : null
    p.width += .009 * grade
  } else if (!cast[person.id]) {
    const d = dice([...(person.id || '')].reduce((h,c) => Math.imul(h,31) + c.charCodeAt(0), seed)), heavy = bulk === 'costaud' || bulk === 'rond'
    p.length *= d(.92,1.08)
    p.lift *= d(.87,1.11)
    p.width += d(-.012,.013) + (heavy ? .018 : 0)
    p.spring *= d(.81,1.17)
    p.twist *= d(.79,1.21)
    p.stroll += d(-.036,.051)
    p.chase += d(-.058,.061)
    p.bias = (p.bias || .07) * d(.4,1.34)
    p.roll = (p.roll || .046) * d(.7,1.36)
    p.sway = (p.sway || .033) * d(.78,1.28)
    p.sink = (p.sink || 0) + (heavy ? .017 : 0)
    p.flick = d(.004,.033)
    p.swing = d(.77,1.24)
    p.pump = d(.78,1.19)
    p.phase = d(-.108,.104)
    if (p.hold && d() < .32) p.hold = null
    else if (!p.hold && d() > .56) p.hold = [d() < .48 ? 'obi' : 'pack']
    if (d() < .5) {
      p.bias *= -1
      p.walk = [p.walk[1],p.walk[0]]
      p.run = [p.run[1],p.run[0]]
      if (p.hold) p.hold = [p.hold[1],p.hold[0]]
    }
  }
  if (person.gown) {
    p.length *= .92
    p.lift *= .84
    p.width = min(.108,p.width)
  }
  if (person.caped) {
    p.hold = null
    p.swing = .68
    p.pump = .74
    p.twist *= .73
  }
  return p
}

// Shared by the street, dialogue and duel rigs. Drive both legs and both
// pendulums from the same travelled distance, even on a slow rendering frame.
export function allures(person, seed, act, limbs, pose) {
  const p = profile(person, seed)
  const grade = person.id?.startsWith('heros-') ? Number(person.id[6]) : -1
  const runner = grade >= 0
  const body = runner ? runningBody(grade, person.caped) : null
  const inclination = [.47,.512,.54,.49,.428][grade]
  const grips = limbs.map((limb,i) => {
    const name = p.hold?.[i]
    if (!name) return null
    const goal = pose(limb,...holds[name])
    if (goal[2]) alignPalm(goal, limb.handFrame)
    return goal
  })
  const width = (person.feet ?? .10) * act.width
  const height = .105 + (person.tall ?? .996) * act.tall * .827
  const e = new Euler(), q = new Quaternion()
  let stop = 0, push = 0, bank = 0, jog = 0, sprint = 0, flow = 0, cycle = 0, length = 0, support = 0
  function rotate(bone, x, y, z, frame, hold, k) {
    q.setFromEuler(e.set(x,y,z,bone.rotation.order))
    if (frame) q.multiply(frame)
    if (hold) q.slerp(hold,k)
    bone.quaternion.slerp(q,flow)
  }
  return {
    get jog() { return jog },
    get sprint() { return sprint },
    rest: 0, tall: 0, sway: 0, runner, body,
    restWidth: mix(person.poise?.width ?? .105, width, .8 * (person.stands ?? 1)),
    restForward: mix((person.poise?.forward ?? .05) * (person.poise?.lead ?? 1), -act.stride, .8 * (person.stands ?? 1)),
    lift: clamp(.937 * p.lift,.72,1.13),
    peak: .33 + .103 * (p.lift - 1),
    swing: p.flick || 0,
    reset() { stop = push = bank = jog = sprint = length = flow = 0; body?.reset(); this.inertia?.reset() },
    advance(speed, dt, scale, state, leg, active) {
      const k = length ? 1 - exp(-dt * 15) : 1
      jog = mix(jog,step(1.69,3.54,speed),k)
      sprint = mix(sprint,step(4.23,11,speed),k)
      body?.update(dt,state,leg,jog,sprint,active)
      // One full left/right cycle. Longer flight shortens the fraction
      // spent on the ground, without stretching either leg beyond its reach.
      const base = speed < 1.6 ? .82 + .68 * step(.26,1.6,speed)
        : speed < 4.2 ? 1.5 + .52 * (speed - 1.6) : 2.852 + .423 * (speed - 4.2)
      const size = clamp(scale ** -.45,.96,1.26)
      const target = base * size * mix(p.length,p.runLength ?? p.length,jog)
      // Keep short legs from cycling twice on the first impulse. Additional
      // speed (water, mastery) lengthens the flight between contacts.
      const settling = length && target > length ? 1 - exp(-dt * 31) : k
      length = Math.max(speed / (2.43 * scale), mix(length,target,settling))
      support = mix(min(.585,.675 / length),min(.46,(.707 + .008 * sprint) / length),jog)
      return length
    },
    span(shuffle) { return mix(support,.286 / length,shuffle) },
    arc(arc, u, span, stride) {
      if (jog < .999) walkArc(arc,u,span,stride,p,1-jog)
      if (!runner) return
      // Slightly delayed heel recovery, then a flexed knee driving forward.
      // Keep the contact point and its tangent unchanged at both ends.
      const swing = clamp((u-span)/(1-span))
      const recovery = sin(Math.PI * swing) ** 2
      // Finish the push with a long calf before folding the heel,
      // then carry the free knee slightly outside the supporting leg.
      const pushOff = step(0,.14,swing) * (1-step(.14,.34,swing))
      const reach = step(.41,.72,swing) * (1-step(.72,1,swing))
      arc.lift += jog * (.036*recovery + .036*sprint*reach - .039*pushOff)
      arc.f += jog * (.041*sprint*recovery + .062*reach - .034*pushOff)
      arc.spread = (arc.spread || 0) + recovery*(.014 + .031*jog)
      arc.toe -= jog*(.182*pushOff + .145*sprint*recovery - .045*reach)
    },
    pelvis(waist, phase, weight, leg, crouch) {
      flow = weight
      stop = clamp(-leg.accel)
      push = clamp(leg.accel)
      bank = leg.bank
      cycle = phase
      const extension = .5 - .5 * cos(2 * cycle)
      const walk = .864 + .042 * p.spring * (1-extension)
      const run = .798 - sprint * .009 + (.063 + .016 * sprint) * p.spring * extension
      const hip = waist.position, r = waist.rotation
      hip.y = mix(hip.y,mix(walk,run,jog) - (p.sink || 0) - crouch,flow)
      hip.x = mix(hip.x,(p.sway || .033) * cos(cycle) - .036 * leg.bank,flow)
      r.y = mix(r.y,-p.twist * .43 * sin(cycle) * leg.fore,flow)
      r.z = mix(r.z,(p.roll || .046) * cos(cycle) + .105 * leg.bank,flow)
      if (runner) {
        // A low drive out of a start, hips behind the heel when braking,
        // shoulders and head leading the change of direction.
        hip.y -= flow * (.039 * stop + .014 * push + .021 * sprint + .03 * bank * bank)
        hip.z += flow * (.046 * stop - .018 * push - .025 * sprint)
        hip.x -= flow * (.036 * bank)
        r.y += flow * (.074 * bank - .036 * sprint * sin(cycle-.18))
        r.z += flow * (.05 * bank + .01 * sin(2 * cycle - .32))
      }
      body?.hips(waist,cycle,flow)
      // Move the hips BEFORE ground sampling. Each foot is solved just once,
      // including on stairs, so a change of weight never drags the sole.
      hip.x += this.rest * (act.shift + .006 * this.sway)
      hip.y = mix(hip.y,height,this.tall)
      r.y -= this.rest * act.turn * .33
    },
    feet(goal,s,styleWidth) {
      goal.left += s * (p.width - .088 - styleWidth) * flow
      goal.left = mix(goal.left,s * width,.8 * this.tall)
      goal.f = mix(goal.f,-s * act.stride,.8 * this.tall)
    },
    torso(chest,skull,waist,leg,watch) {
      if (flow < .001) return
      const pitchRun = runner ? mix(.235 + .1 * p.chase, inclination, sprint) : p.chase * (.77 + .23 * sprint)
      const lean = mix(p.stroll,pitchRun,jog) * leg.fore
      const pitch = -lean - .085 * leg.accel + .023 * p.spring * cos(2 * cycle - .34)
      const turn = p.twist * (.89 - .19 * jog) * sin(cycle - .18) * leg.fore + (p.bias || 0)
      const roll = .8 * (p.roll || .046) * sin(cycle + .49) + .175 * leg.bank - .11 * leg.side
      const c = chest.rotation, h = skull.rotation
      c.x = mix(c.x,pitch,flow)
      c.y = mix(c.y,turn,flow)
      c.z = mix(c.z,roll,flow)
      h.x = mix(h.x,.82 * lean + (p.pitch || 0) - .019 * cos(2 * cycle - .67),flow)
      h.y = mix(h.y,-.81 * (turn + waist.rotation.y) - .17 * leg.bank,flow * (1-watch))
      h.z = mix(h.z,-.69 * (roll + waist.rotation.z),flow)
      if (runner) {
        const shift = .139 * stop - .124 * push
        c.x += flow * shift
        h.x -= flow * (.68 * shift + .044 * sprint)
        c.y += flow * (.124 * bank + .115 * jog * (1-.7*sprint) * sin(cycle-.23))
        h.y += flow * (.34 * bank - .071 * jog * sin(cycle-.36))
        c.z += flow * (.08 * bank - .018 * jog * sin(cycle-.2))
        h.z -= flow * .125 * bank
        body.spine(chest,skull,waist,watch)
      }
    },
    arm(s,arm,hand,wrist,frame) {
      if (flow < .001) return
      const i = s > 0 ? 1 : 0, a = p.walk[i], b = p.run[i], hold = grips[i]
      const k = mix(.987,p.retain || 0,jog)
      if (body) return body.arm(s,arm,hand,wrist,rotate,frame,hold,k)
      const phase = cycle - mix(a.lag,b.lag,jog) - (p.phase || 0)
      const pendulum = s * sin(phase)
      const drive = mix(a.swing * (p.swing || 1) * .9, b.swing * (p.pump || 1) * (.79 + .075 * sprint), jog)
      const upper = mix(a.back,b.back,jog) + pendulum * drive
      const flex = mix(a.flex,b.flex,jog) + drive * (.38 * s * sin(phase-.61) + .09)
      const out = mix(a.out,b.out,jog) + .042 * cos(phase*2) + (p.width - .089) * .8
      const cross = mix(a.cross,b.cross,jog) * (.86 + .27 * pendulum)
      rotate(arm, upper, s*cross, s*(person.caped ? min(.245,out) : out), null,hold?.[0],k)
      rotate(hand, flex, .056*s*pendulum, -.107*s, null,hold?.[1],k)
      rotate(wrist, -.075-.102*s*cos(phase-.19), .057*s, .07*s, frame,hold?.[2],k)
    },
    clench(i) { return flow * mix(grips[i] ? .61 : -.16, (runner ? .66 + .11*sprint : p.run[i].flex * .78),jog) },
  }
}
