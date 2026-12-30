import { cityPlan } from './cityPlans.js'
import { byId } from './geography.js'
import { residents } from './encounters.js'

// Keep the object identity stable across lighting changes. Collision,
// character animation, conversation and both map views all refer to it.
const timetable = {
  naruto: [
    ['Ramen Ichiraku'],
    [
      'school',
      'Tu vois la fenêtre du fond, là-haut ? De ma place, je voyais la falaise. Difficile de se concentrer sur les cours !',
      'Un élève m’a demandé combien de fois j’avais raté mon examen. Je lui ai dit combien de fois j’y étais retourné.',
    ],
    [
      null,
      'Quand les lanternes s’allument, je peux rentrer les yeux fermés. Il suffit de suivre l’odeur du bouillon.',
      'Il reste une place au comptoir. Assieds-toi, je t’invite ! Bon… tu me prêtes un peu de monnaie ?',
    ],
  ],
  sakura: [
    ['Grand pont'],
    [
      'hospital',
      'La relève arrive dans quelques minutes. Je termine les pansements de l’équipe qui vient de rentrer.',
      'Tu boites depuis le pont ? Pose ton sac. Je vais regarder ta cheville avant que tu repartes.',
    ],
    [
      'bazaar',
      'Ces fleurs sont pour une patiente. Elle me demande chaque matin si les premiers bourgeons sont ouverts.',
      'Je dois faire vite. Le marchand va ranger son étal et je lui ai promis de ne pas rentrer les mains vides.',
    ],
  ],
  sasuke: [
    ['Dojo des cerisiers'],
    [
      'fan',
      'Je reconnais les maisons même dans la pénombre. Regarde les éventails au-dessus des portes.',
      'J’avais l’habitude de prendre ce chemin en rentrant de l’Académie. La rue me paraissait plus longue.',
    ],
    [
      'shrine',
      'Écoute. Les pas sur les marches de pierre portent bien plus loin que ceux sur la mousse.',
      'Si tu entends le vent dans les arbres mais plus un seul oiseau, arrête-toi. Quelque chose les a fait taire.',
    ],
  ],
}
const plan = cityPlan(byId.get('konoha'))
const cast = residents
  .filter((person) => person.character)
  .map((person) => {
    const { x, y, z, yaw, lines } = person
    const entries = timetable[person.character]
    const home = { x, y, z, yaw, lines, spot: entries[0][0], atWard: false, wardKind: 'center' }
    const stops = entries.map(([kind, ...text], i) => {
      if (i === 0) return home
      if (!kind) return { ...home, lines: text }
      const district = plan.districts.find((d) => d.kind === kind)
      const a = district.yaw
      // Each ward's approach has a reserved pedestrian strip. The resident
      // stands just to the side of it, facing back towards the visitor.
      const side = person.character === 'sasuke' ? -1.03 : 1.04
      return {
        x: district.x - 4.52 * Math.sin(a) + side * Math.cos(a),
        y: 0,
        z: district.z - 4.52 * Math.cos(a) - side * Math.sin(a),
        yaw: a + Math.PI + side * 0.21,
        atWard: true,
        wardKind: kind,
        spot: district.name,
        lines: text,
      }
    })
    return { person, stops }
  })
export function schedule(hour) {
  for (const { person, stops } of cast) {
    Object.assign(person, stops[hour], { shift: hour, elapsed: 0, lineIndex: -1 })
    delete person.focusYaw
  }
}
export function approachResident(person) {
  const yaw = person.yaw + Math.PI
  const d = person.distance ?? 2.32
  return { x: person.x + d * Math.sin(yaw), z: person.z + d * Math.cos(yaw), yaw }
}
