// What belongs to a walk in town, the chakra, the techniques, the sight in the middle,
// leaves the screen while a film of a trial plays. The place, the goal and the button
// that skips stay.
const id = 'epreuveFilm'
const style = `.${id} :is(#mobility,#chakra,#skills,#bladeKeys,#artStatus,#sight,#meetStrip,#enterRoom,#hit,#launch){visibility:hidden!important}`

export function filming(on) {
  const doc = globalThis.document
  if (!doc?.body?.classList || on === doc.body.classList.contains(id)) return
  if (on && !doc.getElementById(id)) {
    const sheet = doc.createElement('style')
    sheet.id = id
    sheet.textContent = style
    doc.head.append(sheet)
  }
  doc.body.classList.toggle(id, on)
}
