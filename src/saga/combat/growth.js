import { levelOf, maxLevel, needed, ranks } from '../rules.js'
import { bellCount } from '../state.js'
import { worn } from './gear.js'
import { passives } from './arts.js'

export { statNames, percents } from './stats.js'

// Levels carry the numbers, grades carry the rights. Both feed one sheet, which
// the duel only ever reads as ratios: a fair fight stays fair at every level.
export const standard = (level) => ({
  vie: 100 + 12 * (level - 1),
  force: 10 + 2 * (level - 1),
  souffle: 10 + 2 * (level - 1),
  garde: 10 + 2 * (level - 1),
})
export function sheet(save, book) {
  const { level, into, next } = levelOf(save.xp)
  const base = { ...standard(level), elan: 0, riposte: 0, rupture: 0, butin: 0 }
  const traits = new Set()
  // A grade is worth a level and a half: noticeable, never decisive.
  base.vie += 18 * save.rank
  base.force += 3 * save.rank
  base.souffle += 3 * save.rank
  base.garde += 3 * save.rank
  const naked = { ...base }
  for (const source of [...worn(save, book), ...passives(save)]) {
    for (const [key, value] of Object.entries(source.stats || {})) base[key] += value
    if (source.trait) traits.add(source.trait)
  }
  return { level, into, next, rank: save.rank, grade: ranks[save.rank], naked, traits, ...base }
}

// The number of bells sets the pace, not the city, so the five roads stay open.
// Written levels suit a first bell. The leash keeps a wanderer from meeting a
// wall, or a crowd of straw men, without hiding their own progress from them.
// A great opponent never stands above the player: their phases are the difficulty,
// and four levels more made them all but unbeatable, even for a good player.
const pace = 5
export function foeLevel(foe, save) {
  const { level } = levelOf(save.xp)
  // Someone met without a written level is simply as strong as the player.
  if (!Number.isFinite(foe.level)) return level
  if (foe.fixed) return foe.level
  const expected = foe.level + pace * bellCount(save)
  const [below, above] = foe.boss ? [2, 0] : [4, 3]
  return Math.min(maxLevel + 3, Math.max(1, Math.min(level + above, Math.max(level - below, expected))))
}

// A share of the current level, so that a victory never becomes a crumb.
export function spoils(foe, level, save, book) {
  const mine = levelOf(save.xp).level
  const gap = Math.max(0.35, Math.min(1.4, 1 + 0.12 * (level - mine)))
  const share = foe.boss ? 0.62 : foe.wave ? 0.045 : foe.elite ? 0.2 : 0.13
  const xp = Math.round((needed(Math.min(level, maxLevel)) * share * gap) / 5) * 5
  const { butin } = sheet(save, book)
  const money = Math.round((foe.boss ? 60 : foe.wave ? 3 : 9) * (1 + level * 0.09) * (1 + butin / 100))
  return { xp, money }
}

// What a promotion hands over. Given once, by the effect { rank } of the story.
export const pay = [6, 14, 24, 38, 60]
export const promotions = [
  [{ give: 'tenue-academie' }, { give: 'lame-exercice' }, { give: 'bandeau-academie' }],
  [{ give: 'tenue-relais' }, { give: 'bandeau-genin' }, { money: 60 }],
  [{ give: 'tenue-chef' }, { money: 150 }],
  [{ give: 'tenue-conseil' }, { money: 320 }],
  [{ give: 'tenue-charge' }, { money: 600 }],
]
// Wages follow finished quests rather than the clock: nobody is paid to wait.
export const wage = (save, quest) => pay[save.rank] * ({ main: 2, bond: 1, side: 1 }[quest?.kind] || 0)

// A finished quest also teaches, in proportion to the level: the experience
// written in a quest weighs a lot at the start and little at the end.
const lessons = { main: 0.16, bond: 0.12, side: 0.08 }
export const lesson = (save, quest) => {
  const { level } = levelOf(save.xp)
  return level >= maxLevel ? 0 : Math.round((needed(level) * (lessons[quest?.kind] || 0)) / 5) * 5
}

// Grades open techniques and points. A level gives one, a grade gives two.
export const points = (save) => levelOf(save.xp).level - 1 + 2 * save.rank
export { levelOf, needed, maxLevel }
