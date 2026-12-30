import { residents } from '../../encounters.js'
import { legends } from '../../castPlaces.js'
import { catalogue } from '../../skillList.js'

// Le nom de la technique et le modèle viennent de la même fiche que dans le carnet.
// Le dernier nombre choisit la technique dans le répertoire du personnage.
const profiles = [
  ['naruto', 'force', 0x55ccff, 0],
  ['sasuke', 'rush', 0x948bff, 0],
  ['sakura', 'heal', 0xff9aba, 1],
  ['kakashi', 'rush', 0x8be4ff, 0],
  ['hinata', 'rush', 0xa6ceff, 0],
  ['shikamaru', 'bind', 0x8b83bf, 0],
  ['gaara', 'bind', 0xe9aa5f, 0],
  ['lee', 'rush', 0x9bef94, 1],
  ['jiraiya', 'force', 0x65b7ff, 0],
  ['itachi', 'bind', 0xc85973, 1],
  ['minato', 'rush', 0xffdc58, 0],
  ['guy', 'force', 0x75eea3, 3],
  ['tsunade', 'heal', 0x67f2bd, 1],
  ['neji', 'bind', 0xb9e8ff, 0],
  ['kiba', 'rush', 0xf0cab9, 0],
  ['ino', 'heal', 0xd9a6ff, 3],
  ['choji', 'force', 0xeeb26c, 0],
  ['tenten', 'rush', 0xff9090, 0],
  ['shino', 'bind', 0x9c94aa, 1],
  ['sai', 'bind', 0xb0b9cf, 0],
  ['yamato', 'bind', 0xb6cc69, 0],
  ['iruka', 'force', 0xffb665, 0],
  ['asuma', 'rush', 0x62dafa, 0],
  ['kurenai', 'bind', 0xe87684, 0],
  ['bee', 'force', 0xc8e9ff, 1],
  ['temari', 'force', 0xbbf5e2, 0],
  ['kankuro', 'bind', 0xb696ce, 0],
  ['darui', 'rush', 0x7d8cff, 2],
  ['mei', 'force', 0xfc8b70, 0],
  ['chojuro', 'force', 0x62daff, 1],
  ['kurotsuchi', 'bind', 0xffaf8a, 0],
  ['onoki', 'force', 0xf2da9b, 1],
  ['hashirama', 'bind', 0xa6dc79, 0],
  ['tobirama', 'rush', 0x75d6ff, 0],
  ['kushina', 'bind', 0xffce73, 0],
  ['shisui', 'rush', 0xb4e3a8, 0],
  ['madara', 'force', 0x7393ff, 0],
  ['obito', 'rush', 0xff894c, 2],
  ['pain', 'force', 0xce93ff, 0],
  ['konan', 'rush', 0xd5d3ff, 1],
  ['nagato', 'bind', 0xc8a7ff, 1],
  ['orochimaru', 'bind', 0xa2bb71, 0],
  ['kisame', 'bind', 0x67c5dc, 1],
  ['deidara', 'force', 0xffbc66, 0],
  ['sasori', 'bind', 0xc5796b, 0],
  ['kakuzu', 'force', 0xa1b6ff, 2],
  ['haku', 'rush', 0xb4edff, 1],
  ['zabuza', 'force', 0x70b0ec, 0],
]

export const styles = {
  force: { name: 'Puissance', detail: 'Porte des coups lourds.', damage: 11, every: [7, 9] },
  rush: { name: 'Vitesse', detail: 'Frappe plus souvent.', damage: 7, every: [5, 7] },
  bind: { name: 'Entrave', detail: 'Immobilise brièvement sa cible.', damage: 6, every: [7, 9] },
  heal: { name: 'Soin', detail: 'Te rend 4 PV en frappant.', damage: 5, every: [8, 10] },
}
const roster = new Map([...residents, ...legends].map(p => [p.character, p]))
export const recruits = new Map(profiles.map(([id, style, color, skill]) => {
  const person = roster.get(id), technique = catalogue[id][skill].name
  return [id, { person, technique, style, color }]
}))

export const selection = ids => Array.isArray(ids) ? [...new Set(ids)].filter(id => recruits.has(id)).slice(0, 2) : []

export function toggleMember(ids, id) {
  const team = selection(ids)
  if (team.includes(id)) return team.filter(member => member !== id)
  return team.length < 2 && recruits.has(id) ? [...team, id] : team
}

// Only ids persist. A street actor, the cinematic and the melee may all be
// using the same character's appearance, but never share mutable fight state.
export function reinforcements(ids, opponents = []) {
  return selection(ids).filter(id => !opponents.some(p => p.character === id)).map(id => {
    const { person, technique, style, color } = recruits.get(id)
    const { damage, every } = styles[style]
    const { x, y, z, ...model } = person
    return { person: { ...model, dueling: false, available: true }, technique, style, color, damage, every,
      lines: { first: [technique + ' !'], strike: [technique + ' !'], join: ['Ensemble !'], stop: ['Je te couvre !'] } }
  })
}
