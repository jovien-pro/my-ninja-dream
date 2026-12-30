import { trials, chapterTrials, exams, wars } from '../epreuves/liste.js'

// The short name of anything to play, for a button or a title. The goal of the
// step says the rest, in a whole sentence.
const small = {
  scrolls: 'Le tri', dispatch: 'La tournée', seal: 'Le sceau', echo: 'L’écoute', code: 'L’énigme', hunt: 'La poursuite', race: 'La course',
  defend: 'La garde', music: 'La mélodie', stealth: 'L’approche', escort: 'L’escorte', mudra: 'Les signes', ramen: 'La cuisine', fishing: 'La pêche',
}
const chapters = { 1: 'La leçon', 2: 'Le dojo', 13: 'Le conseil', 17: 'Les vingt-trois marches' }
export function nameOf({ kind, game, n, with: options } = {}) {
  return (exams[options?.exam] || wars[options?.war] || trials[game || chapterTrials[n]])?.name ?? small[game] ?? (kind === 'chapter' ? chapters[n] : null) ?? null
}
