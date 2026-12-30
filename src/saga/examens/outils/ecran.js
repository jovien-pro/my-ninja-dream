// The screen during a duel of an exam. The fight writes its own goal, its spirit
// gauge and its advice: the name of the round makes way for the gauge, and voices
// speak under the advice, so that no line ever covers another one.
const css = `
body.examenDuel #saga .sagaTrial{visibility:hidden}
body.examenDuel:not(.touch) #saga .sagaCaption{bottom:72px;max-width:min(480px,calc(100vw - 40px))}
@media (max-width:1180px){body.examenDuel:not(.touch) #saga .sagaCaption{bottom:262px}}
`
// While a round holds the hero, for a film or for what is seen through their own
// eyes, techniques and chakra answer to nobody: they leave the picture to what is
// in the hands. The menu, the goal and the touch controls stay.
const tenu = `
body.examenTient #hud :is(#mobility,#chakra,#bladeKeys,#skills,#sight,#meetStrip,#course,#adventureButton,#advTrail){opacity:0!important;visibility:hidden!important;transition:opacity .3s,visibility 0s .3s}
`
let feuille = null
function classe(nom, on) {
  const page = globalThis.document
  if (!page?.head?.append || !page.body?.classList) return
  if (on && !feuille) {
    feuille = page.createElement('style')
    feuille.textContent = css + tenu
    page.head.append(feuille)
  }
  page.body.classList.toggle(nom, !!on)
}
export const duelEnVue = (on) => classe('examenDuel', on)
let tient = false
export const heroTenu = (on) => { if (tient !== !!on) classe('examenTient', (tient = !!on)) }
