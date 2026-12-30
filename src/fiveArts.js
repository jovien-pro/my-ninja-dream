// The same move can appear in several character lists. Keep the visual
// choice independent of damage, targeting, collision volume and cooldown.
export function choreography(art) {
  if (!art) return
  if (art.partner && art.style === 'rasengan') return 'spiral'
  switch (art.label) {
    case 'mille oiseaux':
      return 'bolt'
    case 'katon - boule de feu supreme':
      return 'flame'
    case 'suiton - dragon aqueux':
      return 'dragon'
    case 'sarcophage de sable':
      return 'sand'
  }
}
