// What a performer asks of a body, by person: written by the rounds, read by the
// models. { name, k, t, snap } an attitude; frozen; air; carry { object, where,
// at, turn }; reach [{ hand, point, pole }]; look (point); effort 0 to 1.
const all = new Map()
export function tenue(id) {
  let s = all.get(id)
  if (!s) all.set(id, (s = {}))
  return s
}
export const relache = (id) => all.delete(id)
// Bodies on stage right now, for whoever needs a hand or a waist.
export const vivants = new Map()
