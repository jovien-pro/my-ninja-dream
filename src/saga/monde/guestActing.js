import { Quaternion } from 'three'
import { V, clamp, sin, mix } from '../../geo.js'
import { poseHand } from '../../gestures.js'
import { poise } from '../../poise.js'
import { blendArc } from '../../blendArc.js'
import { temperament } from '../../temperament.js'

const ease = n => clamp(n) ** 2 * (3 - 2 * clamp(n))

// A quest can request an action over the natural delivery of a line.
// Forearm roll, wrist bend and finger pose use the resident's own frame.
// The last two columns control the open palm and the loose fist.
const angularSpeed = [8.6,11.4,8.2]
const targets = {
  salut:      [.335,.576,-.264,  .02,1,-.28,  -.25,.08,-1,  .93,.02],
  montre:     [.223,.334,-.471,  .09,.11,-1,  -.58,-.74,.06, .71,.06],
  interroge:  [.266,.291,-.344,  .14,.31,-1,  -.29,.91,.33, .53,.08],
  donne:      [.168,.231,-.403,  .06,.19,-1,  -.34,.94,.13, .57,.05],
  élan:       [.365,.355,-.316,  .38,.60,-1,  -.38,.87,.13, .75,.02],
  poing:      [.185,.394,-.323, -.21,1,-.31,  -1,.07,-.04, .03,.88],
  confidence: [.146,.343,-.253, -.64,.97,-.2, -1,.04,.32, .24,.13],
  invite:     [.274,.235,-.324,  .12,.29,-1,  -.48,.89,.24, .52,.1],
}
function arm(limb, profile) {
  const {s} = limb
  const bones = [limb.arm,limb.hand,limb.wrist]
  const current = bones.map(()=>new Quaternion()), arc = bones.map(()=>new Quaternion())
  const cache = new Map()
  function target(name) {
    if (cache.has(name)) return cache.get(name)
    const [x,y,z,dx,dy,dz,nx,ny,nz,open,curl] = targets[name]
    const skeleton = bones.map(n=>({position:n.position,quaternion:new Quaternion()}))
    const [arm,forearm,wrist] = skeleton
    const width = Math.max(0,Math.abs(arm.position.x)-.185)
    const reach = name === 'donne' ? 1 : .82 + profile.energy * .17
    poseHand({s,arm,forearm,wrist},
      V(s * (.19 + (x-.19)*reach + width), y*reach, z*(.5+.5*reach)-width),
      V(.49*s,-.69,.23), V(dx*s,dy,dz), V(nx*s,ny,nz))
    if (!limb.handFrame && limb.castFrame) wrist.quaternion.multiply(limb.castFrame.clone().invert())
    const pose = { rotations:skeleton.map(n=>n.quaternion), open,curl }
    cache.set(name,pose)
    return pose
  }
  // A cut can replace both the gesture and the underlying idle animation
  // on the same frame. Limit the final joint motion, including the release.
  const last = bones.map(()=>new Quaternion())
  let tracking=false
  function limit(dt) {
    let pending=false
    for (let i=0;i<3;i++) {
      const q = bones[i].quaternion
      const step = dt * angularSpeed[i] * (.76+.24*profile.tempo)
      const delta = last[i].angleTo(q)
      if (delta > step) {
        q.copy(last[i].slerp(q,step/delta))
        pending=true
      } else last[i].copy(q)
    }
    return pending
  }
  let level=0, open=0, curl=0, wave=0, pulse=0
  return (name, amount, motion, beat, dt) => {
    const speed = 1 - Math.exp(-dt * 13.5 * profile.tempo)
    level = mix(level,amount,speed)
    if (level < .0005 && !amount) {
      if (level) for(const q of arc) q.identity()
      level = 0
      if (tracking) tracking=limit(dt)
      return
    }
    if (!tracking) {
      for (let i=0;i<3;i++) last[i].copy(bones[i].quaternion)
      tracking=true
    }
    if (name) {
      const pose = target(name)
      const rate = level < .025 ? 1 : speed
      for (let i=0;i<3;i++) current[i].slerp(pose.rotations[i],rate)
      open = mix(open,pose.open,rate)
      curl = mix(curl,pose.curl,rate)
    }
    for (let i=0;i<3;i++) {
      const q = bones[i].quaternion
      blendArc(q,current[i],level,arc[i])
    }
    wave = mix(wave,motion,speed)
    pulse = mix(pulse,beat,speed)
    limb.arm.rotation.x += level * (.07*pulse + .093 * sin(Math.PI * level))
    limb.hand.rotation.z += s * level * (.122*wave - .046*pulse)
    limit(dt)
    const f = limb.flex
    if (f) {
      f[0] = mix(f[0],open,level)
      f[1] = mix(f[1],curl,level)
      f[2] *= 1-level
      f[3] *= 1-level
    } else limb.seal?.(0, mix(.21,curl,level), open*level)
  }
}

export function guestActing(rig, key) {
  const p = temperament(key)
  const { style, energy, tempo, lead } = p
  const form = poise(key)?.form
  const main = form === 'hip' ? -lead : lead
  const reserved = style==='quiet' || style==='still' || style==='solemn' || style==='shy'
  const lively = style==='bright' || style==='bold' || style==='rhythm'
  const arms = rig.limbs.map(l=>arm(l,p))
  let look=0, lift=0, nod=0, yaw=0, lean=0, attending=0
  return s => {
    const { dt, gesture:g, mood, voice } = s
    const age = g?.age || 0, name = g?.name
    const active = ease(age / (.31 / tempo)) * (1-ease((age-.83)/.52))
    const still = 1-clamp(s.speed / 1.65)
    const rate = 1-Math.exp(-dt * 10 * tempo)
    const listen = s.focus || voice || g
    const weary = mood==='peine' || mood==='épuisé'
    const recoil = name==='recul' || name==='surpris'
    const bow = name==='incline' ? .106 : name==='acquiesce' ? .088 * sin(age * 5.29) : recoil ? -.055 : 0
    const laugh = name==='rire' ? .037 * active * (1+sin(age*12*tempo)) : 0
    const attitude = (weary ? -.072 : mood==='colère' ? -.053 : mood==='peur' ? .044 : 0)
    lean = mix(lean,still*(attitude - .42*bow*active - energy*laugh),rate)
    yaw = mix(yaw,name==='non' ? (.098+.084*energy)*sin(age*10*tempo)*active : 0,rate)
    nod = mix(nod,-bow*active*(.65+.35*energy),rate)
    look = mix(look,clamp(s.gaze||0,-1.03,1.03),rate)
    lift = mix(lift,clamp(s.tilt||0,-.33,.4),rate)
    attending = mix(attending,listen ? .69+p.settle*.36 : .18,rate)
    rig.chest.rotation.x += lean
    rig.chest.rotation.y += look * .26
    // Release part of a turned resting pose so the other speaker, not the
    // camera, becomes the centre of attention.
    rig.skull.rotation.y += yaw + .74*look - attending *
      clamp(rig.skull.rotation.y + rig.chest.rotation.y - .26*look,-.56,.56)
    const bowAtRest = clamp(rig.skull.rotation.x + rig.chest.rotation.x,-.32,.32)
    const upright = weary || style==='shy' ? .22 : .54
    rig.skull.rotation.x += lift + nod - .57*lean - upright * attending * bowAtRest
    for (let i=0;i<arms.length;i++) {
      const primary = rig.limbs[i].s === main
      const offer = name==='donne'
      const pledge = name==='élan' && (key==='lee' || key==='guy' || key==='naruto')
      let cue = targets[name] ? name : null
      if (!primary && !offer) cue = lively && name==='élan' ? 'invite' : null
      if (pledge && primary) cue = 'poing'
      if ((reserved || style==='dry') && (name==='élan' || name==='interroge' || name==='confidence')) cue = null
      if (name==='salut' && reserved) cue = primary ? 'confidence' : null
      if (key==='naruto' && !name && voice && primary) cue = 'invite'
      const weight = offer ? 1 : name==='montre' || name==='salut' ? .92 : clamp(.36+.55*energy)
      const strength = cue ? weight * still * (name ? active : .62) : 0
      const wave = name==='salut' ? sin(13*tempo*age) : 0
      arms[i](cue,strength,wave,voice?.beat||0,dt)
    }
  }
}
