import genin from './genin/index.js'
import chunin from './chunin/index.js'
import jonin from './jonin/index.js'
import hokage from './hokage/index.js'

// Finished exams only, by id: { genin, chunin, jonin, hokage }. Each one follows
// the contract at the top of ../epreuves/cadre.js, like any great trial.
// An exam played in several times is { acts: [trial, trial] }: chunin, before and
// after the war of the pass.
export default { genin, chunin, jonin, hokage }
