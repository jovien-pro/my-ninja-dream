import { amarres } from './amarres.js'
import { radeau } from './radeau.js'
import { voix } from './voix.js'
import { words } from './texte.js'
import { script, signed } from './parole.js'
import { medals } from './regles.js'
import { steady } from '../action/pause.js'
import { strangers as unknown } from '../action/roles.js'

// The storm. The street floods, someone is missing, and everyone has a remark.
//
// options, all optional:
//   lost    who or what is missing: an id of the book, or words such as « le registre »
//   twist   one of the eight of regles.js
//   roles   { role: id of the book }, for the roles of `names` in texte.js
//   texts   same shape as `words` in texte.js. Check them with strangers(texts)
//   props   'suna', 'ame', 'kiri', or { slot: model }: see decor.js
//   crew    when a whole group is missing, who they are: ids of the book, first the
//           one who speaks. Any sentence of a list may then be signed by another of
//           them: ['kiri.compas', '…'].
// Some towns tell it with their own people without asking for anything: see affaires/.
const play = { amarres, radeau, voix }
export default {
  id: 'tempete',
  phases: words.phases.map(({ id, name, goal }) => steady({
    id, name, goal,
    start(ctx) {
      // The screen reads the name and the goal of the phase itself.
      const own = script(ctx).say.phases.find((p) => p.id === id)
      Object.assign(this, { name: own.name, goal: own.goal })
      return play[id](ctx)
    },
  })),
  medals,
}

// ——— For whoever writes the texts of a town ———
const line = (v) => Array.isArray(v) && v.length > 1 && v.every((s) => typeof s === 'string')
const speaker = (v) => line(v) && (v[0] in words.names || v[0] === 'hero')
// Lists read by position: one more is ignored, one less is a silence.
const fixed = ['amarres.film', 'amarres.end', 'amarres.hamano.come', 'amarres.last.thrown', 'radeau.film', 'radeau.end', 'voix.film', 'voix.late', 'voix.foundBird', 'voix.foundBarrel', 'voix.found.solo', 'voix.found.groupe', 'voix.found.chose', 'voix.gate', 'voix.chain', 'voix.way', 'voix.gap']
// Sentences that change with the number of people lost: one is enough for both.
const pairs = ['go', 'on', 'again', 'there']

// What the trial would never read, and what has the wrong shape. [] when all is well.
export const strangers = (texts) => {
  if (!texts) return []
  const { phases, ...rest } = texts, out = [], drift = rest.voix?.drift
  if (drift && typeof drift === 'object') rest.voix = { ...rest.voix, drift: Object.fromEntries(Object.entries(drift).map(([k, v]) => [k, pairs.includes(k) && typeof v === 'string' ? [v, v] : v])) }
  // A signed sentence counts as a sentence.
  const unsigned = (base, over) => (typeof base === 'string' && signed(over) ? over[1] : base && over && typeof base === 'object' && typeof over === 'object' && !Array.isArray(base) && !Array.isArray(over) ? Object.fromEntries(Object.entries(over).map(([k, v]) => [k, unsigned(base[k], v)])) : over)
  out.push(...unknown(words, unsigned(words, rest)))
  if (phases !== undefined && !Array.isArray(phases)) out.push('phases (liste attendu)')
  else for (const p of phases ?? []) {
    const own = words.phases.find((o) => o.id === p?.id)
    out.push(...(own ? unknown(own, p, {}, 'phases.' + p.id) : [`phases.${p?.id}`]))
  }
  // Inside the lists: [who, text] stays [who, text], a sentence stays a sentence.
  const inside = (base, over, path) => {
    if (!base || !over || typeof base !== 'object' || typeof over !== 'object' || Array.isArray(base) !== Array.isArray(over)) return
    if (!Array.isArray(base)) return Object.keys(over).forEach((k) => k in base && inside(base[k], over[k], path ? path + '.' + k : k))
    if (speaker(base)) return line(over) || out.push(`${path} ([qui, phrase] attendu)`)
    if (fixed.includes(path) && over.length < base.length) out.push(`${path} (${base.length} attendus)`)
    const spoken = speaker(base[0])
    over.forEach((v, i) => (spoken ? line(v) : typeof v === 'string' || signed(v) || (line(v) && !(v[0] in words.names) && !/^[\w.]+$/.test(v[0]))) || out.push(`${path}.${i} (${spoken ? '[qui, phrase]' : 'phrase'} attendu)`))
  }
  inside(words, rest, '')
  return out
}
