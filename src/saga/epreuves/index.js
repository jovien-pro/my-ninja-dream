import action from './action/index.js'
import ruse from './ruse/index.js'
import wars from '../guerres/index.js'
import exams from '../examens/index.js'

// Playable trials. A trial still being built is absent, and the world then
// plays the older, shorter exercise so that every quest can be finished.
export const playable = { ...action, ...ruse }
// An exam in several acts is { acts: [trial, trial] }.
const act = (exam, n = 1) => (exam?.acts ? exam.acts[n - 1] : exam)
export const find = (game, options = {}) => ({ guerre: wars[options.war], examen: act(exams[options.exam], options.act) }[game] ?? playable[game]) ?? null
