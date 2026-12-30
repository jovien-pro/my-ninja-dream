import { apply } from '../state.js'
import { levelOf, maxLevel } from '../rules.js'
import { catalogue } from '../../skillList.js'
import { spoils } from '../combat/growth.js'

// The same meeting counts once, whether it happens in a quest or in the street.
export const rewards = { met: { xp: 12 } }
export const milestones = [10, 25, 50, 100, 150, 200]
// One page of the notebook for each grade. It rewards curiosity and never
// stands in the way of a promotion.
export const goals = [
  { target: 8, name: 'Carnet d’aspirant', money: 30 }, { target: 20, name: 'Carnet de genin', money: 60 },
  { target: 45, name: 'Carnet de chûnin', money: 140 }, { target: 80, name: 'Carnet de jônin', money: 280 },
  { target: 120, name: 'Carnet de Hokage', money: 500 }, { target: 200, name: 'Carnet du monde', money: 900 },
]
// How hard somebody is to beat, from the number of techniques they master.
const letters = [[20, 'S'], [13, 'A'], [9, 'B'], [5, 'C'], [0, 'D']]
const beyond = { D: -2, C: 0, B: 1, A: 2, S: 4 }
const kage = /^(Premier|Deuxième|Troisième|Quatrième|Cinquième|Sixième|Septième) \S*kage$/, feared = /^(Démon à (huit|neuf|dix) queues|Origine du chakra|Clan Ôtsutsuki)$/
export function rating(person) {
  if (kage.test(person.role) || feared.test(person.role)) return 'S'
  const arts = Object.keys(catalogue[person.character] || {}).length, letter = letters.find(([n]) => arts >= n)[1]
  return /^Démon à/.test(person.role) && letter !== 'S' ? 'A' : letter
}
const home = (person) => person.siteId || 'konoha'

export function meetings(save, roster, items = {}) {
  const known = new Map(), places = new Map()
  for (const person of roster) {
    if (!person.character || known.has(person.character)) continue
    known.set(person.character, person)
    if (!places.has(home(person))) places.set(home(person), [])
    places.get(home(person)).push(person)
  }
  const count = () => Object.keys(save.met).filter((id) => known.has(id)).length
  const people = (site) => places.get(site) || []
  const at = (site) => {
    const total = people(site).length, met = people(site).filter((p) => save.met[p.character]).length
    return { met, total, left: total - met }
  }
  // Paid once each, even when a save already holds enough faces for several.
  function reached() {
    const done = goals.filter((g) => count() >= g.target && !save.flags['carnet.' + g.target])
    for (const g of done) {
      save.flags['carnet.' + g.target] = true
      apply(save, { money: g.money })
    }
    return done.at(-1) || null
  }
  function greet(person) {
    const id = person?.character
    if (!known.has(id) || save.met[id]) return null
    save.met[id] = { site: home(person), won: 0, lost: 0 }
    apply(save, rewards.met)
    const n = count(), milestone = milestones.includes(n) ? n : n === known.size ? n : 0
    if (milestone) apply(save, { money: milestone * 2 })
    return { person, count: n, total: known.size, milestone, here: at(home(person)), goal: reached() }
  }
  return {
    greet,
    rating,
    people,
    at,
    entry: (id) => save.met[id] || null,
    // The duel stays the one of the game. Only what it teaches follows the
    // level of the player, a little less each time against the same person.
    duel(person, won) {
      const first = greet(person), entry = save.met[person?.character]
      if (!entry) return null
      entry[won ? 'won' : 'lost']++
      if (!won) return { first, victory: false, gain: null }
      const letter = rating(person), level = Math.max(1, Math.min(maxLevel, levelOf(save.xp).level + beyond[letter]))
      const full = spoils({ elite: letter === 'A' || letter === 'S' }, level, save, items), worth = [1, 0.55, 0.3][entry.won - 1] ?? 0.2
      const gain = { xp: Math.max(5, Math.round((full.xp * worth) / 5) * 5), money: Math.round(full.money * worth) }
      apply(save, gain)
      return { first, victory: entry.won === 1, letter, gain }
    },
    get count() { return count() },
    get beaten() { return Object.entries(save.met).filter(([id, m]) => known.has(id) && m.won).length },
    get total() { return known.size },
    // The next page to fill.
    get goal() {
      const next = goals.find((g) => count() < g.target) || (count() < known.size ? { target: known.size, name: 'Carnet complet' } : null)
      return next && { target: next.target, count: count(), name: next.name, text: 'Rencontre ' + next.target + ' personnages' }
    },
    // One page per place. An unknown face stays a silhouette with its district.
    pages() {
      const pages = new Map()
      for (const [site, list] of places) pages.set(site, list.map((person) => {
        const entry = save.met[person.character]
        return { id: person.character, name: entry ? person.name : null, role: entry ? person.role : null, spot: person.spot || person.address, ...entry }
      }))
      return pages
    },
  }
}
