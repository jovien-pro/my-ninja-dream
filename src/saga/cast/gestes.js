import { Quaternion, Vector3 } from 'three'
import { clamp, step, mix } from './moule.js'

// Speaking hand, reach, cadence and looseness. The other hand can stay on
// the belt or under the elbow instead of copying every stressed syllable.
const delivery = {
  kaede:   [1, .86, .91, .86],  nao:     [0, .92, 1.18, .83],
  takeru:  [1, 1.05, .96, 1.17], rino:   [1, .80, 1.11, .83],
  ikue:    [0, .81, .94, 1.08], genjiro: [0, 1.03, .86, 1.21],
  kuzuri:  [0, .76, .86, .98],  mio:     [1, .96, 1.19, .86],
  isao:    [1, .73, .81, .94],
}
// Wrist relative to chest, forearm roll, wrist flexion, finger curl.
// A direction is indicated with the whole hand, not a clenched fist.
const cues = {
  parle:      [.215, .267, -.327, .62, -.08, .93],
  montre:     [.211, .345, -.451, .36, -.12, .76],
  interroge:  [.266, .305, -.363, 1.32, -.18, .81],
  élan:       [.363, .349, -.349, .96, -.13, .70],
  donne:      [.142, .235, -.399, 1.19, -.10, .74],
  confidence: [.117, .370, -.236, .12, -.07, 1.12],
  salut:      [.337, .530, -.281, .62, .08, .64],
  libre:      [.290, -.047, -.086, .12, -.03, 1.12],
}
const Y = new Vector3(0,1,0), X = new Vector3(1,0,0)

// Built on first use. A wrist keeps a small bend, with most of the turn
// distributed along the forearm. No new poses or vectors per syllable.
export function dialogueArms(person, seed, limbs, pose, stance, rest) {
  const energy = clamp(person.lively ?? .8, .25, 1.2)
  const [lead, size, pace, curl] = delivery[person.id] || [
    +(seed % 4 !== 0), .62 + .25*energy + (seed % 5)*.021, .74 + .26*energy + (seed % 7)*.026, .88 + (seed % 7)*.046,
  ]
  const width = Math.max(0, (person.build?.chest ?? 1) - 1)*.14
  const turn = new Quaternion()
  const arms = limbs.map((limb,i)=>{
    const poses = Object.create(null)
    const solve = name => {
      if (poses[name]) return poses[name]
      const [x,y,z,roll,bend] = cues[name], s = limb.s
      const scale = name === 'libre' ? 1 : size
      const p = pose(limb,[.2 + (x-.2)*scale + width, y*scale, z*(.48+.52*scale)-width],
        name === 'libre' ? [.51,-.22,.81] : [.34,-.85,.19])
      p[1].multiply(turn.setFromAxisAngle(Y, -s*.72*roll))
      p[2] = new Quaternion().setFromAxisAngle(Y, -s*.28*roll).multiply(turn.setFromAxisAngle(X, bend))
      if (limb.handFrame) p[2].multiply(limb.handFrame)
      poses[name] = p
      return p
    }
    const base = stance.arms[i]?.goal || rest[i]
    const at = limb.wrist.position.clone().applyQuaternion(base[1]).add(limb.hand.position).applyQuaternion(base[0]).add(limb.arm.position)
    return { solve, behind:at.z > .065, folded:at.x*limb.s < 0 && at.y > .26,
      current:[new Quaternion(),new Quaternion(),new Quaternion()], level:0, closed:1, target:null, into:0, wave:0, arc:0 }
  })
  // A folded pose can be mirrored. Unfold the arm on top first.
  const upper = arms.findIndex(a=>a.folded)
  const primary = upper<0 ? lead : upper
  let stress = 0, phrase = 0
  return (s, dt, seated, hand, spread, blendArm, carrying, still) => {
    const g = s.gesture
    spread[0] = spread[1] = 0
    if (s.busy || s.hands || s.fight || s.vertical) {
      arms[0].level = arms[1].level = stress = phrase = 0
      return false
    }
    const name = Object.prototype.hasOwnProperty.call(cues,g?.name) ? g.name : null
    const talking = !!s.voice && !carrying
    phrase = talking ? phrase + dt : 0
    stress = mix(stress, s.voice?.beat || 0, 1-Math.exp(-dt*10))
    let active = false
    for (let i=0;i<2;++i) {
      const a = arms[i], main = primary === i
      const age = name ? g.age - (main || name === 'donne' ? 0 : .10) : 0
      const named = name && age >= 0 && age < 1.16 && (main || name === 'donne' || name === 'élan')
      const target = named ? name : main && talking ? 'parle' : null
      const rear = a.behind && !seated
      const speed = rear ? 1.75 : seated ? 1.89 : 2.29
      a.level = clamp(a.level + (target ? 1 : -1)*dt*pace*speed)
      if (!a.level) { a.target = null; a.wave = a.arc = 0; continue }
      active = true
      if (target) {
        const goal = a.solve(target)
        // A line can be skipped while a hand is still in the air.
        a.into = target === a.target ? a.into + dt*pace : 0
        a.target = target
        const blend = a.level <= dt*pace*speed ? 1 : 1-Math.exp(-dt*pace*8*step(-.035,.162,a.into))
        for (let j=0;j<3;j++) a.current[j].slerp(goal[j],blend)
        a.closed = mix(a.closed,cues[target][5]*curl,blend)
      }
      // Clear the waist before bringing a hand out from behind the back.
      // Reverse the same arc when the speaker is interrupted mid-gesture.
      const lift = step(0,1,a.level), reach = rear ? step(.29,1,a.level) : lift
      if (rear && reach<1) blendArm(i,a.solve('libre'),still*step(0,.5,a.level))
      const weight = still * (person.caped && energy < .35 ? .36 : 1)
      blendArm(i,a.current,reach*weight)
      const phase = named ? Math.PI*step(.23,1.14,age) : 0, ease = 1-Math.exp(-dt*18)
      a.wave = mix(a.wave, name === 'salut' ? Math.sin(2*phase) : 0, ease)
      a.arc = mix(a.arc, Math.sin(phase), ease)
      const { wave, arc } = a
      const pulse = stress + .13*Math.sin(phrase*pace*4.2 + i)
      // Lift the upper arm clear of the lower cuff when unfolding.
      if (a.folded && !seated) limbs[i].arm.rotation.x += .193*weight*Math.sin(Math.PI*lift)
      limbs[i].wrist.rotation.x -= reach*weight*(.073*arc + .035*stress)
      limbs[i].arm.rotation.x += reach*weight*(.106*pulse + .027*wave + .068*arc)
      limbs[i].hand.rotation.z += reach*weight*(.132*wave - limbs[i].s*.043*pulse)
      spread[i] = weight*step(.13,.96,lift)*(.48 + .26*arc + .28*stress)
      hand[i] = mix(hand[i],a.closed - .125*stress - .082*arc,lift*weight)
    }
    return active
  }
}
