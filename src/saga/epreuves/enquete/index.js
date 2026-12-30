import { accusation } from './accusation.js'
import { indices } from './indices.js'
import { mensonge } from './mensonge.js'
import { medals } from './regles.js'
import { temoins } from './temoins.js'

// The investigation: hear the witnesses, save the clues from a zealous sweeper,
// break the lie, then play the night back and name somebody.
//
// The quest gives { question, witnesses, clues, lies, culprits, truth }. The
// clues are listed in the order of the night: the fourth phase relies on it.
export default { id: 'enquete', phases: [temoins, indices, mensonge, accusation], medals }
