// The wheel of orders. A touch acts at once; a held key slows the battle down
// and opens four words around the hero. The stick chooses, letting go shouts.
//   ordres(t, [haut, droite, bas, gauche])      each { nom, note, non?, fn }
//   update(dt, input) → { tap, hold }
export function ordres(t, choix) {
  let tenu = -1, ouvert = false, ici = -1, avant = 1
  const ferme = () => {
    ouvert = false
    t.b.tempo = avant
    t.ui.etat.roue = null
    tenu = -1
  }
  return {
    choix,
    get ouvert() { return ouvert },
    update(dt, input) {
      let tap = false
      if (input.pressed) {
        tap = true
        tenu = 0
      } else if (tenu >= 0) {
        if (!input.held) {
          const pris = ouvert ? choix[ici] : null
          ferme()
          if (pris && !pris.non) pris.fn()
        } else if ((tenu += dt) > 0.24 && !ouvert) {
          ouvert = true
          ici = -1
          avant = t.b.tempo
          t.b.tempo = 0.16
          t.son.corde(196, 0, 0.7)
        }
      }
      if (ouvert) {
        if (Math.hypot(input.x, input.y) > 0.45) {
          const k = Math.abs(input.x) > Math.abs(input.y) ? (input.x > 0 ? 1 : 3) : input.y > 0 ? 0 : 2
          if (k !== ici && choix[k]) t.son.toc(0)
          ici = choix[k] ? k : ici
        }
        t.ui.etat.roue = { choix, ici }
      }
      return { tap, hold: ouvert }
    },
    clear() { if (ouvert) ferme() },
  }
}
