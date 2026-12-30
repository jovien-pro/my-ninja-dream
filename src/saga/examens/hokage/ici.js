// Until the shelves of the exam know this evening, it brings its own words.
import pack from '../textes/index.js'
import { people, talks, foes } from '../textes/hokage.js'
for (const [n, l] of Object.entries({ people, talks, foes })) for (const [k, v] of Object.entries(l)) (pack[n] ??= {})[k] ??= v
