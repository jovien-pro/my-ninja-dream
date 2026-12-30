import { levelOf, maxLevel } from '../rules.js'

// Each entry is both the answer to a habit and the clue given before the next bout.
const readings = {
  light: ['mur', 'sourdine', 'Il couvre les coups rapides. Brise sa garde.'],
  heavy: ['vent', 'voltige', 'Il esquive les attaques lourdes. Raccourcis tes séries.'],
  technique: ['fauve', 'coupeurs-d-eau', 'Il te collera au corps pour couper tes signes.'],
  counter: ['ruse', 'doublures', 'Il feinte pour provoquer tes contres.'],
  patient: ['tisseur', 'gants-de-cire', 'Il garde ses distances. Reste au contact.'],
}
const count = n => Number.isSafeInteger(n) && n > 0 ? n : 0
const record = s => s.flags['liberte.kori'] || {}
const tactic = s => Object.hasOwn(readings, record(s).read) ? record(s).read : 'patient'
export function rivalInfo(save) {
  const { won, lost } = record(save)
  return 'Kôri · ' + count(won) + '–' + count(lost) + ' · ' + readings[tactic(save)][2]
}
export function rival(save) {
  const { won, lost } = record(save)
  const read = tactic(save), [temper, school] = readings[read]
  const advance = Math.min(3, Math.floor(count(won) / 2))
  return {
    id: 'liberte.kori', name: 'Kôri', role: 'Rival du relais', school, temper,
    read, fixed: true, level: Math.min(maxLevel + 3, levelOf(save.xp).level + advance),
    skill: Math.min(.76, .38 + .043 * count(won) + .014 * count(lost)),
    body: { kind: 2, seed: 163 }, fate: 'note ta dernière feinte sur son poignet',
  }
}
export function remember(save, won, sample) {
  const old = record(save)
  const heat = {}
  // A recent bout weighs more than an old one. A defeat still teaches Kôri.
  for (const k of ['light', 'heavy', 'technique', 'counter'])
    heat[k] = Math.round(((old.heat?.[k] || 0) * .35 + (sample[k] || 0)) * 10) / 10
  const best = Object.keys(heat).sort((a,b) => heat[b] - heat[a])[0]
  save.flags['liberte.kori'] = {
    heat, read: heat[best] ? best : 'patient', won: count(old.won) + +won, lost: count(old.lost) + +!won,
  }
}
export const mastery = (save, skill) => Math.min(5, count(save?.flags?.['liberte.' + skill]))
export const priceOfArt = (cost, save) => cost > 0 ? Math.max(1, Math.round(cost * (1 - .04 * mastery(save, 'economie')))) : cost
export const bondOf = (bonds, id) => count(bonds?.['shinobi.' + id])
export function earnBonds(save, squad) {
  const unlocked = []
  for (const { person } of squad || []) {
    const id = person?.character
    if (!id) continue
    const n = bondOf(save.bonds, id) + 1
    save.bonds['shinobi.' + id] = n
    if (n === 2) unlocked.push(person.name)
  }
  return unlocked
}
export const combined = { force: 'Tonnerre à deux voix', rush: 'Trajectoires croisées', bind: 'Nœud des deux rives', heal: 'Second souffle' }
