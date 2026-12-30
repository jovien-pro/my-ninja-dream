import { medals } from './regles.js'
import { murmures } from './murmures.js'
import { place } from './places.js'
import { heure } from './heure.js'
import { nom } from './nom.js'

export default { id: 'fantome', phases: [murmures, place, heure, nom], medals }
