// The same trial in another town: other people, other words, same rules.
// Three optional entries of the quest's `with`:
//   roles   { kaede: 'enju' }       a role of the trial is played by somebody of the book:
//                                   name, voice and body come from there.
//   texts   same shape as the trial's own texte.js. Objects are merged key by key; a
//           sentence or a list replaces the original one entirely. Roles keep their
//           original names in there: { kaede: ['…'] } is said by Enju above.
//   props   { cloche: 'treuil' }    see each trial for what it can draw.

const plain = (v) => !!v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype

// Default words with those of the quest on top. Never touches either of them.
export function reword(base, over) {
  if (over === undefined || over === null) return base
  if (!plain(base) || !plain(over)) return over
  const out = { ...base }
  for (const [key, value] of Object.entries(over)) out[key] = key in base ? reword(base[key], value) : value
  return out
}

// What a quest's texts would say that the trial never reads, and what has the
// wrong shape: ['lines.prep.flim', 'goals (liste attendue)']. Empty when all is well.
//   free: keys under which any name is welcome, such as the roles of one line.
export function strangers(base, over, { free = [] } = {}, path = '') {
  if (over === undefined || over === null) return []
  const kind = (v) => (Array.isArray(v) ? 'liste' : plain(v) ? 'objet' : typeof v === 'string' ? 'phrase' : typeof v === 'function' ? 'fonction' : typeof v)
  if (kind(base) !== kind(over)) return [`${path} (${kind(base)} attendu)`]
  if (!plain(base)) return []
  return Object.keys(over).flatMap((key) => {
    const name = path ? path + '.' + key : key
    if (key in base) return strangers(base[key], over[key], { free }, name)
    return free.includes(key) ? [] : [name]
  })
}

// Who plays each role. cast: { role: { name, body } }, the trial's own people.
// Returns { role: { who, name, short, body } }: `who` for ctx.say, `name` only when
// the book has no page for them, `body` for ctx.actor.
export function recast(cast, options, book) {
  const people = book?.people ?? {}, out = {}
  for (const [role, own] of Object.entries(cast)) {
    const id = options?.roles?.[role] ?? role, page = people[id]
    if (page) out[role] = { who: id, name: null, short: page.name.split(',')[0].split(' ')[0], body: id }
    else out[role] = { who: id, name: own.name, short: own.short ?? own.name.split(',')[0], body: own.body }
  }
  return out
}
