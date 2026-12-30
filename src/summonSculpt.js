import { ox, spider, salamander, turtle } from './summonWild.js'
import { legs } from './summonLegs.js'
import { cat, horse, tapir } from './summonMammals.js'
import { frog, ape, raccoon } from './summonSages.js'
import { shell, husk } from './summonTitan.js'
import { serpent, mollusc, beetle } from './summonSpirits.js'
import { group, sin, cos } from './geo.js'

const sculpt = {
  gamabunta: frog,
  gamahiro: frog,
  gamamaru: frog,
  gamatatsu: frog,
  gyuki: ox,
  isobu: turtle,
  ibuse: salamander,
  kyodaigumo: spider,
  tora: cat,
  manda: serpent,
  aoda: serpent,
  hakuja: serpent,
  baku: tapir,
  chomei: beetle,
  fukasaku: frog,
  shima: frog,
  kosuke: frog,
  gama: frog,
  gamaken: frog,
  genbu: shell,
  ninkame: shell,
  katsuyu: mollusc,
  saiken: mollusc,
  kokuo: horse,
  matatabi: cat,
  pochi: cat,
  shu: cat,
  enma: ape,
  songoku: ape,
  shukaku: raccoon,
  jubi: husk,
}
export function summonBody(root, mat, key) {
  const torso = group(root)
  const anim = {}
  sculpt[key](torso, mat, key, anim)
  legs(root, mat, key)
  return (t, attention, voice, look, blink, m, response) => {
    const { face, jaw } = anim
    const a = m?.attack
    const breathTime = response?.breathTime ?? t
    const breath = sin(breathTime * 2.489)
    const pitch =
      0.018 * breath +
      0.036 * attention +
      (response?.pitch || 0) -
      (m?.pitch || 0) * 0.62 +
      (m?.form.neck || 0) +
      0.16 * (a?.wind || 0) -
      0.26 * (a?.bite || 0)
    face.rotation.set(
      pitch,
      look * 0.76 - 0.417 * (m?.twist || 0) + 0.25 * (m?.bank || 0) + (m?.form.track || 0),
      -0.59 * (m?.lean || 0) + 0.018 * cos(breathTime * 1.723) + (response?.roll || 0),
      'YXZ',
    )
    if (jaw) jaw.rotation.x = -0.063 - 0.31 * voice - 0.36 * (a?.open || 0) + (key === 'aoda' ? -0.459 : 0)
    anim.blink?.(blink)
    anim.animate?.(t, m, response)
    if (!m) {
      torso.scale.y = 1 + 0.009 * breath
      if (key === 'chomei') torso.position.y = 0.117 + 0.079 * sin(t * 3.721)
    } else torso.scale.y = 1
  }
}
