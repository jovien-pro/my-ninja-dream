import { enrole } from '../cast/recrues.js'
import { RECRUES } from './armee/corps.js'

// Somebody of the armies who has a name and lines to say: a body of their own, cut
// by the cast workshop, worn on the gestures of the recruit who has the same build.
//   const k = nomme({ id, sex, age, bulk, tall, tones, skin, eyes, hair, face, wear }, secours)
//   b.recrute({ body: k, kit: 'libre', … })          they fight, sit and laugh like the others
//   acte({ sur, nom, gens: [k] }, …)                 cut before the phase, not in the middle of it
// `secours`: the recruit who stands for them if the workshop is switched off.
export const nomme = (spec, secours = 0) => (RECRUES ? enrole(spec) : secours)
