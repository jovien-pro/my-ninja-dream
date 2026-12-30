import { faces } from './faces.js'

// Portraits rendered from the character models. Lookups return the same
// address for a given character on every frame.
//   portraitOf(person)   the opponent, the very object the duel was given
//   portraitOf()         the one the player leads, nothing outside the story
const worn = new WeakMap(), led = []
export const meet = (person, id) => void worn.set(person, id)
export function lead(id) {
  led.push(id)
  return () => void led.splice(led.indexOf(id), 1)
}
export const portraitOf = (person) => faces[person ? worn.get(person) ?? person.model?.id : led[0]]
