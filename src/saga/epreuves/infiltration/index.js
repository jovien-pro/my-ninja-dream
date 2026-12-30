// The night of the guards: three phases, one district, one goose.
//   options.target   what we came to fetch: an id of the book, or plain words. It also
//                    chooses the story: who, where, and what is so funny (affaires/)
//   options.roles, options.texts, options.props   on top of that, see histoire.js
//   options.twist    one of the shared twists, see regles.js
import { medaille } from './regles.js'
import { phases } from './texte.js'
import { conte, strangers } from './histoire.js'
import { reperage } from './phase1.js'
import { troisVerrous } from './phase2.js'
import { toutLeMonde } from './phase3.js'
import { steady } from '../action/pause.js'

export { strangers }
const starts = [reperage, troisVerrous, toutLeMonde]
// Name and goal belong to the story of the quest: put on at each start.
const phase = (id, i) => steady({
  id, ...phases[i],
  start(ctx) {
    Object.assign(this, conte(ctx.options, ctx.book).words.phases[i])
    return starts[i](ctx)
  },
})
export default {
  id: 'infiltration',
  phases: ['semelles', 'verrous', 'debout'].map(phase),
  medals: medaille,
}
