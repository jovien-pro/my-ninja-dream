// Vocabulary shared by every saga pack. Pure data and pure functions: this file
// runs in Node, so a pack can be checked without opening the game.
export const regions = ['feuille', 'suna', 'iwa', 'kumo', 'kiri', 'ame']
export const bells = ['suna', 'iwa', 'kumo', 'kiri', 'ame']
export const hours = ['jour', 'crépuscule', 'nuit']
// The weather a story may bring over a country, under the names of overworld.js.
// 'storm' is rain with lightning and thunder.
export const weathers = ['clear', 'rain', 'storm', 'snow', 'mist', 'cloud']
export const moods = ['calme', 'joie', 'colère', 'peur', 'peine', 'doute', 'ruse', 'épuisé']

// Outings reuse the existing journeyField, puzzles the existing adventurePuzzles.
export const outings = ['race', 'escort', 'hunt', 'defend', 'stealth']
export const puzzles = ['mudra', 'seal', 'dispatch', 'echo', 'code', 'scrolls']
export const crafts = ['ramen', 'fishing', 'music']

// kind → [required fields, average minutes outside walking and reading]
export const steps = {
  go: [['at'], 0],
  talk: [['who', 'talk'], 0],
  walk: [['who', 'to', 'lines'], 0],
  find: [['spots'], 0],
  fight: [['foe'], 0],
  trial: [['game', 'at'], 2.5],
  chapter: [['n'], 4],
  wait: [['hour'], 0.2],
}
export const kinds = { main: 'Histoire', side: 'Rencontre', bond: 'Lien', rumor: 'Rumeur' }

export const ranks = ['Aspirant', 'Genin', 'Chûnin', 'Jônin', 'Hokage']
export const letters = ['D', 'C', 'B', 'A', 'S']
export const chapters = 17 // trials of adventureStory.js, replayed by a chapter step

export const maxLevel = 40
export const needed = (level) => Math.round(90 * level + 14 * level ** 1.6)
export function levelOf(xp) {
  let level = 1
  while (level < maxLevel && xp >= needed(level)) xp -= needed(level++)
  return { level, into: xp, next: level === maxLevel ? 0 : needed(level) }
}
