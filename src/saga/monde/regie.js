// Named gestures use the same clock as the lips. When the shot changes
// the listener has already started responding, as in a real conversation.
const responses = {
  joie: ['joie', 'acquiesce'], ruse: ['doute', 'surpris'], colère: ['doute', 'recul'],
  peine: ['peine', 'incline'], peur: ['doute', 'surpris'], épuisé: ['peine', 'incline'],
  doute: ['calme', 'acquiesce'], calme: ['calme', 'acquiesce'],
}
const delivery = { ruse:'confidence', peine:'incline', peur:'recul', colère:'montre', doute:'interroge', épuisé:'incline' }
export function direction(line, duration, number, answers) {
  const cue = line.direction || {}, question = line.text.includes('?')
  const [mood, response] = responses[line.mood] || responses.calme
  const action = cue.action || (question ? 'interroge' : delivery[line.mood]) || (line.mood === 'joie' ? 'élan' : number % 3 === 1 ? 'parle' : null)
  const handover = action === 'plis'
  return {
    action, handover, to: cue.to, shot:cue.shot,
    listen: cue.listen || (question ? 'surpris' : response),
    reaction: cue.reaction || (question && mood === 'calme' ? 'doute' : mood),
    // A countershot at the end of selected lines, never several cuts per sentence.
    cut: !handover && (cue.cut || answers || (number % 3 === 1 && (question || ['peine','peur','colère'].includes(line.mood)))) ? Math.max(1.38,duration-.15) : Infinity,
    reply: handover ? .45 : Math.max(.41, duration-.46),
  }
}
export function cueAt(beat, age, listener) {
  const elapsed = age - (listener ? beat.reply : .08)
  if (elapsed < 0) return null
  const name = listener && beat.handover ? 'reçoit' : listener ? beat.listen : beat.action
  if (!name) return null
  // The receiving hands come down a little after the delivering ones.
  const length = beat.handover ? 1.99 : 1.48
  if (elapsed >= length) return null
  return { name, age: elapsed / length * 1.48, dialogue:true }
}
const colours = {
  calme:[.095,.046,.006], joie:[.239,.121,-.044], ruse:[.17,.063,.118],
  peine:[-.099,.034,.178], peur:[-.116,.119,.205], colère:[.32,.027,-.085],
  doute:[.017,.063,.127], épuisé:[-.082,.041,.108],
}
export function lamps() {
  const lit = new Set()
  return {
    on(figure, mood, dt) {
      const light = figure?.skin?.uniforms?.stageLight?.value
      if (!light) return
      const [r,g,b] = colours[mood] || colours.calme
      const factor = lit.has(light) ? 1-Math.exp(-dt*5.4) : 1
      light.set(light.x+(r-light.x)*factor,light.y+(g-light.y)*factor,light.z+(b-light.z)*factor)
      lit.add(light)
    },
    clear(){
      for(const light of lit) light.set(0,0,0)
      lit.clear()
    },
  }
}
