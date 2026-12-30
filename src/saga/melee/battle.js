// The officer roster is independent of the two armies and of story residents.
// Only these named opponents have duel AI, a lock-on and a health bar.
export const battleLimit = 6
const ranks = [5, 7, 8]
const lines = [
  ['Patrouilleur', 'fauve', 'ninja', 'grenat', 'sportif'],
  ['Garde', 'mur', 'soldat', 'nuit', 'costaud'],
  ['Éclaireur', 'vent', 'candidat', 'pétrole', 'mince'],
]
const names = [
  'Tôma', 'Aya', 'Jûbei', 'Misao', 'Sen', 'Retsu', 'Akino', 'Shô', 'Natsu', 'Hakuya', 'Jun', 'Kinu',
  'Shima', 'Kanta', 'Chie', 'Gaku', 'Sae', 'Kô', 'Rei', 'Capitaine Genzo',
]
export function battleRanks(compact) {
  let wave = 0, sent = 0, delay = 0
  const limit = compact ? 4 : battleLimit
  const total = ranks.reduce((a, b) => a + b)
  const end = () => ranks.slice(0, wave + 1).reduce((a, b) => a + b)
  const troops = names.map((name, i) => {
    const captain = i === total - 1
    const [role, temper, trade, tones, bulk] = lines[(i + (i >= ranks[0] ? 1 : 0)) % (i < ranks[0] ? 2 : 3)]
    const uniform = {
      id: 'bataille-' + i, trade, tones, bulk, seed: i * 197 + 41, age: 21 + (i * 11) % 23,
      sex: [1, 3, 6, 8, 11, 12, 14, 16, 18].includes(i) ? 'f' : 'h',
    }
    return { id: 600 + i, name, role, walker: true, temper: captain ? 'maitre' : temper, captain,
      ...(captain ? { saga: 'genzo' } : { uniform }) }
  })
  const rules = {
    foe: (p) => p.captain
      ? { skill: 0.62, balance: 66, logs: 1 }
      : { skill: 0.12 + wave * 0.07, balance: 48, logs: 0, ranker: true },
    attack: (n, kind, p) => n * (p.captain ? 4.1 : 20) * (kind === 'technique' ? 0.55 : kind === 'counter' ? 1.65 : 1),
    defense: (n, hp, p) => n * (p?.captain ? 0.87 : 0.48),
  }
  return {
    rules, limit, total,
    get wave() { return wave + 1 },
    get waves() { return ranks.length },
    // A failed placement keeps the fighter in reserve. The first of the new
    // rank steps in on the last fall so there is never a false victory.
    reinforce(dt, count, spawn, rally) {
      if (!count && sent === end() && sent < total) {
        wave++
        rally()
      }
      if (count >= limit || sent === end() || (count && (delay -= dt) > 0)) return false
      delay = count ? 0.22 : 0.12
      if (!spawn(troops[sent])) return false
      sent++
      return true
    },
  }
}
