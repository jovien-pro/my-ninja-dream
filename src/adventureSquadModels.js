import { Batch, clamp, group, sin } from './geo.js'
import { jacket, sash, coatTails, legs } from './adventureWardrobe.js'
import { locomotion } from './shinobi.js'
import { squadArms } from './adventureSquadArms.js'
import { portrait } from './squadPortrait.js'

const cream = 0xffeed1,
  garnet = 0xba2041
const sides = [-1, 1]
const palette = {
  kaede: { skin: 0xefad88, hair: 0x442041, iris: 0x854470, coat: cream, trim: garnet, dark: 0x422638 },
  rino: { skin: 0xffbf8c, hair: 0x783c28, iris: 0x0d8774, coat: 0x3bb39b, trim: 0x0b7269, dark: 0x153844 },
  takeru: { skin: 0xde9263, hair: 0x161a28, iris: 0xb95b1a, coat: 0xe79027, trim: 0x414d72, dark: 0x243252 },
}

export function teammate(parent, mat, id, grade, level) {
  const root = group(parent),
    waist = group(root, 0, 0.94),
    chest = group(waist),
    skull = group(chest, 0, 0.722),
    tail = group(skull, 0, 0.189, 0.184)
  root.name = id
  const rank = Math.min(grade, 3)
  const t = {
    ...palette[id],
    kaede: id === 'kaede',
    rino: id === 'rino',
    takeru: id === 'takeru',
    rank,
    level,
    skull,
  }
  const scale = t.kaede ? 1.056 : t.rino ? 0.847 + 0.034 * rank : 0.887 + 0.044 * rank
  const b = new Batch()
  sash(b, t)
  b.mesh(waist, mat)
  jacket(b, t)
  b.mesh(chest, mat)
  const look = portrait(skull, tail, mat, t)
  const scarf = coatTails(waist, mat, t)
  const limbs = sides.map((s) => {
    const arm = group(chest, s * (t.takeru ? 0.209 : 0.181), 0.451),
      hand = group(arm, 0, -0.304),
      wrist = group(hand, 0, -0.267)
    const arms = squadArms(arm, hand, wrist, s, t, mat)
    const leg = group(waist, s * 0.095, -0.012),
      shin = group(leg, 0, -0.426),
      foot = group(shin, 0, -0.401)
    const bend = legs(b, t, s, leg, shin, foot, mat)
    return { s, arm, hand, wrist, leg, shin, foot, bend, ...arms }
  })
  const poise = {
    lead: t.rino ? -1 : 1,
    forward: t.takeru ? 0.152 : 0.081,
    width: t.takeru ? 0.206 : t.kaede ? 0.132 : 0.149,
  }
  const actor = locomotion({ root, waist, chest, skull, tail, limbs, scarf, look, poise }, false, scale)
  // Arms hang slack until the first frame of animation.
  for (const { s, arm, hand } of limbs) {
    arm.rotation.set(-0.05, 0, s * 0.17)
    hand.rotation.x = 0.24
  }
  // Kaede brings her gloved hands together at the obi, Takeru sets both
  // fists at his hips and Rinô greets the recruit with a wave.
  actor.gesture = (time, weight, mode) => {
    if (weight < 0.003) weight = 0
    const cheer = mode === 'watch' ? clamp((sin(time * 2.15) - 0.12) * 2.5) : 0
    const wave = mode === 'gather' && t.rino ? clamp(0.65 + 0.85 * sin(time * 1.75)) : 0
    skull.rotation.z += weight * (t.rino ? 0.105 : t.takeru ? -0.072 : 0.012)
    skull.rotation.x += weight * (0.032 * sin(time * 2.27) + 0.112 * cheer)
    for (const limb of limbs) {
      limb.gesture(time, weight, cheer, wave)
      limb.bend()
    }
  }
  actor.gesture(0, 0)
  return actor
}
