// The great trials. Each one lasts several minutes, in at least three phases,
// and takes place in the real streets.
//   needs: fields a quest must give in `with`
//   minutes: typical duration for players who know the rules
export const trials = {
  // Action
  toits: { name: 'La course des toits', minutes: 6.7, team: 'action', needs: ['rival'] },
  infiltration: { name: 'La nuit des gardes', minutes: 11.6, team: 'action', needs: ['target'] },
  filature: { name: 'La filature', minutes: 8.8, team: 'action', needs: ['suspect'] },
  convoi: { name: 'Le convoi', minutes: 8.3, team: 'action', needs: ['cargo'] },
  siege: { name: 'Le siège', minutes: 11.2, team: 'action', needs: ['captain'] },
  tempete: { name: 'La tempête', minutes: 8.9, team: 'action', needs: ['lost'] },
  // Armies, built in src/saga/guerres/
  guerre: { name: 'La guerre', minutes: 16, team: 'guerre', needs: ['war'] },
  // Passing a grade, built in src/saga/examens/
  examen: { name: 'L’examen', minutes: 15, team: 'examen', needs: ['exam'] },
  // Wits
  enquete: { name: 'L’enquête', minutes: 8.3, team: 'ruse', needs: ['question', 'witnesses', 'clues', 'lies', 'culprits', 'truth'] },
  sanctuaire: { name: 'Le sanctuaire aux mécanismes', minutes: 6.5, team: 'ruse', needs: ['rooms'] },
  tournoi: { name: 'La fête foraine', minutes: 9.3, team: 'ruse', needs: ['rival', 'stands'] },
  banquet: { name: 'Le grand service', minutes: 9.3, team: 'ruse', needs: ['cook', 'guests'] },
  fantome: { name: 'La chambre de l’absent', minutes: 6.1, team: 'ruse', needs: ['name', 'objects', 'echo'] },
  carillon: { name: 'Le carillon', minutes: 10.6, team: 'ruse', needs: ['partner'] },
}
// The five great wars of the story, in order. `bells`: silent bells when they break out.
export const wars = {
  col: { name: 'Le col aux bannières', bells: 2, fighters: 60, minutes: 11 },
  rives: { name: 'La nuit des deux rives', bells: 3, fighters: 120, minutes: 17.4 },
  crue: { name: 'La vallée noyée', bells: 4, fighters: 200, minutes: 17.5 },
  portes: { name: 'Les cinq armées devant la porte', bells: 5, fighters: 300, minutes: 16.4 },
  noms: { name: 'La bataille des noms', bells: 5, fighters: 400, minutes: 20.6 },
}
// The four great exams, one per grade. `rank`: the grade they open. `chapters`:
// the old chapters they absorb. `acts`: played in several times, with { exam, act: 2 }.
// `minutes`: the whole exam, measured like the trials, its real duels cut short.
export const exams = {
  genin: { name: 'L’examen Genin', rank: 1, minutes: 6, chapters: [3] },
  chunin: { name: 'L’examen Chûnin', rank: 2, minutes: 26, acts: 2, chapters: [7, 8] },
  jonin: { name: 'L’examen Jônin', rank: 3, minutes: 14.5, chapters: [] },
  hokage: { name: 'La passation', rank: 4, minutes: 20, chapters: [] },
}
export const minutesOf = (game, options = {}) => {
  const exam = game === 'examen' && exams[options.exam]
  return exam ? exam.minutes / (exam.acts || 1) : (game === 'guerre' && wars[options.war]?.minutes) || trials[game].minutes
}
// Long enough to be saved between two phases: closing the game never costs more than one.
export const keptKey = (game, { war, exam, act = 1 } = {}) =>
  game === 'guerre' ? 'guerre.' + war : game === 'examen' ? 'examen.' + exam + '.' + act : null
// The other great trials are played in several towns, twice in a row at times: what is
// kept belongs to the quest, and to its first or second trial of that name.
export function storyKey(book, game, step) {
  const named = (s) => (s.kind === 'trial' ? s.game : s.kind === 'chapter' ? chapterTrials[s.n] : null)
  for (const [id, quest] of Object.entries(book?.quests ?? {})) {
    const i = quest.steps.indexOf(step)
    if (i >= 0) return [game, id, quest.steps.slice(0, i).filter((s) => named(s) === game).length].join('.')
  }
  return null
}
export const twists = ['feuilles', 'sable', 'eboulement', 'vent', 'brume', 'pluie', 'crue', 'tour']
export const stands = ['kunai', 'anneaux', 'tambour', 'lanternes', 'bras']
export const rooms = ['lumiere', 'eau', 'poids', 'echo', 'ombre']

// A chapter of the old adventure keeps its place and its meaning, but its
// one-minute exercise becomes a great trial. The others stay a lesson, a duel or a choice.
export const chapterTrials = {
  4: 'toits', 5: 'enquete', 6: 'carillon', 7: 'infiltration', 9: 'tempete', 10: 'sanctuaire',
  11: 'tempete', 12: 'convoi', 14: 'guerre', 16: 'toits',
}
