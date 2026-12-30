// The rooftop race: four phases, one rival who talks too much, and somebody who
// counts their tiles.
//
// options, all optional:
//   rival   an id of the book, or just a name. Some have a story of their own: affaires/.
//   twist   one of the eight of regles.js
//   roles   { meme: id of the book }
//   texts   same shape as `words` in texte.js, on top of the story
import { start as depart } from './depart.js'
import { start as tuiles } from './tuiles.js'
import { start as ruban } from './ruban.js'
import { start as finale } from './finale.js'
import { told } from './commun.js'
import { phases } from './texte.js'
import { medals } from './regles.js'
import { steady } from '../action/pause.js'

const play = { depart, tuiles, ruban, finale }
export default {
  id: 'toits',
  phases: phases.map(({ id, name, goal }) => steady({
    id, name, goal,
    start(ctx) {
      // The screen reads the name and the goal of the phase itself.
      const own = told(ctx).words.phases.find((p) => p.id === id)
      Object.assign(this, { name: own.name, goal: own.goal })
      return play[id](ctx)
    },
  })),
  medals,
}
