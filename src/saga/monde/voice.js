// Mouth openings and nods timed on the vowels of a sentence. No audio track.
export function phrasing(text, pace = 1) {
  const cues = []
  let cursor = 0.07, index = 0
  for (const word of text.toLowerCase().match(/[a-zà-ÿœ]+|[.,?!…:;]/g) || []) {
    if (/[.,?!…:;]/.test(word)) {
      cursor += word === ',' ? 0.15 : 0.29
      continue
    }
    for (const vowel of word.matchAll(/[aeiouyéèàâîêôùœëû]+/g)) {
      const wide = /[aàâèê]/.test(vowel[0]), round = /[ouôùœû]/.test(vowel[0])
      const stress = index++ % 4 === 0
      const length = (0.13 + 0.038 * wide + 0.024 * stress) * pace
      if (/[mbp]/.test(word[vowel.index - 1] || '')) cursor += 0.04
      cues.push({ start: cursor, length, round, stress, gain: wide ? 0.9 : round ? 0.7 : 0.6 })
      cursor += length * 0.9
    }
    cursor += 0.04
  }
  const question = text.includes('?')
  const at = (elapsed) => {
    const voice = { open: 0, round: 0, beat: 0, question }
    for (const cue of cues) {
      const t = (elapsed - cue.start) / cue.length
      if (t < -0.5) break
      if (t > 1.8) continue
      if (cue.stress) voice.beat = Math.max(voice.beat, Math.max(0, 1 - Math.abs(t - 0.45) * 0.87) ** 2)
      if (t <= 0 || t >= 1) continue
      const open = Math.sin(t * Math.PI) ** 0.82
      voice.open = Math.max(voice.open, open * cue.gain)
      if (cue.round) voice.round = Math.max(voice.round, open)
    }
    return voice
  }
  return { at, duration: cursor }
}
