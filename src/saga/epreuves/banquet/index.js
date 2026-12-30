import { medal } from './regles.js'
import { mise } from './phase1.js'
import { rush } from './phase2.js'
import { impossible } from './phase3.js'
import { last } from './phase4.js'

export default { id: 'banquet', phases: [mise, rush, impossible, last], medals: medal }
